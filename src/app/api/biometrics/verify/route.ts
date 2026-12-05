import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE_NAME, validateSessionToken } from '@/lib/auth/service';
import { verifyBiometricSession } from '@/lib/biometrics/challenge-store';
import { SessionPadSummary } from '@/lib/biometrics/liveness';

export async function POST(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const user = token ? validateSessionToken(token) : null;

  if (!user) {
    return NextResponse.json(
      { error: 'Authentication required for identity verification.' },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const { mode, studentName, studentId, department } = body ?? {};

    if (!studentName || typeof studentName !== 'string' || !studentName.trim()) {
      return NextResponse.json({ error: 'Student name is required.' }, { status: 400 });
    }
    if (!studentId || typeof studentId !== 'string' || !studentId.trim()) {
      return NextResponse.json({ error: 'Student ID is required.' }, { status: 400 });
    }

    // Accessible manual fallback (camera unavailable / denied / accessibility needs)
    if (mode === 'manual_fallback') {
      const { registeredEmail, accessibilityReason } = body ?? {};
      if (
        !registeredEmail ||
        typeof registeredEmail !== 'string' ||
        registeredEmail.trim().toLowerCase() !== user.email.toLowerCase()
      ) {
        return NextResponse.json(
          {
            verified: false,
            error:
              'Confirmed university email does not match your signed-in account.',
          },
          { status: 403 }
        );
      }

      return NextResponse.json({
        verified: true,
        method: 'manual_accessibility_fallback',
        confidence: 100,
        padScore: null,
        message: 'Accessible manual identity confirmation completed.',
        verificationToken: crypto.randomBytes(16).toString('hex'),
        accessibilityReason:
          typeof accessibilityReason === 'string' && accessibilityReason.trim()
            ? accessibilityReason.trim()
            : 'Camera unavailable or accessibility accommodation',
        student: {
          name: studentName.trim(),
          studentId: studentId.trim(),
          department: typeof department === 'string' ? department.trim() : '',
        },
      });
    }

    // Live 3D Liveness + Presentation Attack Detection (PAD) verification
    const { challengeId, nonce, signature, padSummary } = body ?? {};
    if (!challengeId || !nonce || !signature || !padSummary) {
      return NextResponse.json(
        { verified: false, error: 'Invalid biometric verification payload.' },
        { status: 400 }
      );
    }

    const result = verifyBiometricSession({
      userId: user.id,
      challengeId: String(challengeId),
      nonce: String(nonce),
      signature: String(signature),
      padSummary: padSummary as SessionPadSummary,
    });

    if (!result.verified) {
      return NextResponse.json(
        {
          verified: false,
          padScore: result.padScore,
          livenessConfidence: result.livenessConfidence,
          spoofSignals: result.spoofSignals,
          error: result.message,
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      verified: true,
      method: 'live_3d_pad',
      padScore: result.padScore,
      confidence: result.livenessConfidence,
      verificationToken: result.verificationToken,
      message: result.message,
      student: {
        name: studentName.trim(),
        studentId: studentId.trim(),
        department: typeof department === 'string' ? department.trim() : '',
      },
    });
  } catch {
    return NextResponse.json(
      { verified: false, error: 'Failed to process biometric verification.' },
      { status: 500 }
    );
  }
}
