import crypto from 'crypto';
import {
  evaluatePadSession,
  generateRandomizedChallenges,
  LivenessChallengeType,
  SessionPadSummary,
} from './liveness';

interface StoredBiometricChallenge {
  challengeId: string;
  userId: string;
  nonce: string;
  challenges: LivenessChallengeType[];
  issuedAt: number;
  expiresAt: number;
  used: boolean;
  signature: string;
}

const BIOMETRIC_HMAC_SECRET =
  process.env.BIOMETRIC_CHALLENGE_SECRET || 'campusconnect_pad_secret_2026_ephemeral';

const globalForBiometrics = globalThis as unknown as {
  __campusconnect_biometric_challenges?: Map<string, StoredBiometricChallenge>;
};

const challengeStore: Map<string, StoredBiometricChallenge> =
  globalForBiometrics.__campusconnect_biometric_challenges ?? new Map();
globalForBiometrics.__campusconnect_biometric_challenges = challengeStore;

function signChallenge(params: {
  challengeId: string;
  userId: string;
  nonce: string;
  challenges: LivenessChallengeType[];
  issuedAt: number;
  expiresAt: number;
}): string {
  const payload = `${params.challengeId}:${params.userId}:${params.nonce}:${params.challenges.join(',')}:${params.issuedAt}:${params.expiresAt}`;
  return crypto.createHmac('sha256', BIOMETRIC_HMAC_SECRET).update(payload).digest('hex');
}

function purgeExpiredChallenges(): void {
  const now = Date.now();
  for (const [id, entry] of challengeStore.entries()) {
    if (entry.expiresAt + 60_000 < now) {
      challengeStore.delete(id);
    }
  }
}

export function issueBiometricChallenge(userId: string): {
  challengeId: string;
  nonce: string;
  challenges: LivenessChallengeType[];
  issuedAt: number;
  expiresAt: number;
  signature: string;
} {
  purgeExpiredChallenges();

  const challengeId = `bio-${crypto.randomUUID()}`;
  const nonce = crypto.randomBytes(16).toString('hex');
  const challenges = generateRandomizedChallenges();
  const issuedAt = Date.now();
  const expiresAt = issuedAt + 120_000; // 2 minute live session window

  const signature = signChallenge({
    challengeId,
    userId,
    nonce,
    challenges,
    issuedAt,
    expiresAt,
  });

  challengeStore.set(challengeId, {
    challengeId,
    userId,
    nonce,
    challenges,
    issuedAt,
    expiresAt,
    used: false,
    signature,
  });

  return { challengeId, nonce, challenges, issuedAt, expiresAt, signature };
}

export function verifyBiometricSession(params: {
  userId: string;
  challengeId: string;
  nonce: string;
  signature: string;
  padSummary: SessionPadSummary;
}): {
  verified: boolean;
  padScore: number;
  livenessConfidence: number;
  spoofSignals: string[];
  message: string;
  verificationToken?: string;
} {
  const { userId, challengeId, nonce, signature, padSummary } = params;
  const stored = challengeStore.get(challengeId);

  if (!stored) {
    return {
      verified: false,
      padScore: 0,
      livenessConfidence: 0,
      spoofSignals: ['missing_or_expired_challenge'],
      message: 'Session challenge expired or invalid. Please try again.',
    };
  }

  if (stored.used) {
    return {
      verified: false,
      padScore: 0,
      livenessConfidence: 0,
      spoofSignals: ['replay_attempt_detected'],
      message: 'Spoofing attempt detected. Please try again.',
    };
  }

  const now = Date.now();
  if (now > stored.expiresAt) {
    challengeStore.delete(challengeId);
    return {
      verified: false,
      padScore: 0,
      livenessConfidence: 0,
      spoofSignals: ['challenge_timeout'],
      message: 'Verification session timed out. Please try again.',
    };
  }

  // Constant-time check for user binding, nonce, and HMAC signature
  const expectedSig = signChallenge(stored);
  const sigMatch =
    signature.length === expectedSig.length &&
    crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSig));

  if (stored.userId !== userId || stored.nonce !== nonce || !sigMatch) {
    return {
      verified: false,
      padScore: 0,
      livenessConfidence: 0,
      spoofSignals: ['tampered_challenge_token'],
      message: 'Spoofing attempt detected. Please try again.',
    };
  }

  // Mark challenge single-use immediately before evaluating PAD
  stored.used = true;

  // Verify the exact issued challenges were completed in order within this live session
  const expectedTypes = stored.challenges;
  const completed = padSummary.challengesCompleted || [];

  const challengeOrderValid =
    completed.length === expectedTypes.length &&
    expectedTypes.every((expectedType, idx) => {
      const c = completed[idx];
      return (
        c &&
        c.type === expectedType &&
        c.startedAtMs >= stored.issuedAt - 2000 &&
        c.completedAtMs <= now + 2000 &&
        c.completedAtMs >= c.startedAtMs
      );
    });

  if (!challengeOrderValid) {
    return {
      verified: false,
      padScore: 0,
      livenessConfidence: 0,
      spoofSignals: ['challenge_sequence_mismatch'],
      message: 'Spoofing attempt detected. Please try again.',
    };
  }

  const padEval = evaluatePadSession(padSummary);
  if (!padEval.passed) {
    return {
      verified: false,
      padScore: padEval.padScore,
      livenessConfidence: padEval.livenessConfidence,
      spoofSignals: padEval.spoofSignals,
      message: padEval.message,
    };
  }

  const verificationToken = crypto
    .createHmac('sha256', BIOMETRIC_HMAC_SECRET)
    .update(`verified:${userId}:${challengeId}:${now}`)
    .digest('hex');

  return {
    verified: true,
    padScore: padEval.padScore,
    livenessConfidence: padEval.livenessConfidence,
    spoofSignals: [],
    message: 'Live verification successful.',
    verificationToken,
  };
}
