import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE_NAME, validateSessionToken } from '@/lib/auth/service';
import { issueBiometricChallenge } from '@/lib/biometrics/challenge-store';

export async function POST(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const user = token ? validateSessionToken(token) : null;

  if (!user) {
    return NextResponse.json(
      { error: 'Authentication required to initiate biometric verification.' },
      { status: 401 }
    );
  }

  const challenge = issueBiometricChallenge(user.id);
  return NextResponse.json({
    challengeId: challenge.challengeId,
    nonce: challenge.nonce,
    challenges: challenge.challenges,
    issuedAt: challenge.issuedAt,
    expiresAt: challenge.expiresAt,
    signature: challenge.signature,
  });
}
