export type LivenessChallengeType = 'blink' | 'turn_left' | 'turn_right' | 'smile';

export interface FaceBox {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
  centerX: number;
  centerY: number;
}

export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface FaceTelemetry {
  faceBox: FaceBox;
  yawDeg: number;
  pitchDeg: number;
  eyeAspectRatio: number;
  blendshapeBlink: number;
  blendshapeSmile: number;
  depthReliefRatio: number;
  earCheekAsymmetry: number;
}

export interface FrameAntiSpoofMetrics {
  faceMotionDiff: number;
  bgMotionDiff: number;
  glareRatio: number;
  laplacianVariance: number;
  moireEnergy: number;
  bezelEdgeScore: number;
}

export interface ChallengeCompletionEvidence {
  type: LivenessChallengeType;
  startedAtMs: number;
  completedAtMs: number;
  durationMs: number;
  peakValue: number;
  baselineValue: number;
  parallaxDelta: number;
}

export interface SessionPadSummary {
  frameCount: number;
  avgFaceMotion: number;
  maxFaceMotion: number;
  avgBgMotion: number;
  avgGlareRatio: number;
  avgLaplacianVariance: number;
  avgMoireEnergy: number;
  maxBezelEdgeScore: number;
  avgDepthRelief: number;
  maxParallaxDelta: number;
  challengesCompleted: ChallengeCompletionEvidence[];
}

export interface PadEvaluationResult {
  passed: boolean;
  padScore: number;
  livenessConfidence: number;
  spoofSignals: string[];
  message: string;
}

export const CHALLENGE_PROMPTS: Record<LivenessChallengeType, string> = {
  blink: 'Please blink your eyes.',
  turn_left: 'Turn your head slightly.',
  turn_right: 'Turn your head slightly.',
  smile: 'Smile naturally for a moment.',
};

export const CHALLENGE_HINTS: Record<LivenessChallengeType, string> = {
  blink: 'Blink naturally once or twice while looking at the camera.',
  turn_left: 'Gently turn your head slightly to the left, then look back.',
  turn_right: 'Gently turn your head slightly to the right, then look back.',
  smile: 'Give a brief natural smile so facial muscle movement is verified.',
};

/**
 * Generates 2 randomized distinct challenges for a single live session:
 * always pairing an eye/expression challenge with a 3D head-pose challenge.
 */
export function generateRandomizedChallenges(): LivenessChallengeType[] {
  const expressionPool: LivenessChallengeType[] = ['blink', 'smile'];
  const posePool: LivenessChallengeType[] = ['turn_left', 'turn_right'];

  const first = expressionPool[Math.floor(Math.random() * expressionPool.length)];
  const second = posePool[Math.floor(Math.random() * posePool.length)];

  // Ensure blink is frequently included and order is randomized
  return Math.random() > 0.35 ? [first, second] : [second, first];
}

function dist2D(a: Point3D, b: Point3D): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function computeEyeAspectRatio(
  landmarks: Point3D[],
  outerIdx: number,
  innerIdx: number,
  topA: number,
  botA: number,
  topB: number,
  botB: number
): number {
  const outer = landmarks[outerIdx];
  const inner = landmarks[innerIdx];
  const horiz = dist2D(outer, inner);
  if (horiz <= 1e-5) return 0.3;

  const v1 = dist2D(landmarks[topA], landmarks[botA]);
  const v2 = dist2D(landmarks[topB], landmarks[botB]);
  return (v1 + v2) / (2 * horiz);
}

/**
 * Extracts normalized bounding box, 3D head pose angles, EAR, blendshapes,
 * and 3D depth relief from MediaPipe 478 landmarks + transformation matrix.
 */
export function extractFaceTelemetry(params: {
  landmarks: Point3D[];
  transformationMatrix?: number[] | Float32Array | null;
  blendshapes?: Array<{ categoryName: string; score: number }>;
}): FaceTelemetry {
  const { landmarks, transformationMatrix, blendshapes } = params;

  let minX = 1;
  let minY = 1;
  let maxX = 0;
  let maxY = 0;
  for (const pt of landmarks) {
    if (pt.x < minX) minX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y > maxY) maxY = pt.y;
  }

  const faceBox: FaceBox = {
    minX: Math.max(0, minX),
    minY: Math.max(0, minY),
    maxX: Math.min(1, maxX),
    maxY: Math.min(1, maxY),
    width: Math.max(0, maxX - minX),
    height: Math.max(0, maxY - minY),
    centerX: (minX + maxX) / 2,
    centerY: (minY + maxY) / 2,
  };

  // Left & Right Eye Aspect Ratio (MediaPipe FaceMesh indices)
  const leftEAR = computeEyeAspectRatio(landmarks, 33, 133, 159, 145, 158, 153);
  const rightEAR = computeEyeAspectRatio(landmarks, 362, 263, 386, 374, 385, 380);
  const eyeAspectRatio = (leftEAR + rightEAR) / 2;

  // Blendshape scores
  const bsMap = new Map<string, number>();
  if (blendshapes) {
    for (const item of blendshapes) {
      bsMap.set(item.categoryName, item.score);
    }
  }
  const blendshapeBlink =
    ((bsMap.get('eyeBlinkLeft') ?? 0) + (bsMap.get('eyeBlinkRight') ?? 0)) / 2;
  const blendshapeSmile =
    ((bsMap.get('mouthSmileLeft') ?? 0) + (bsMap.get('mouthSmileRight') ?? 0)) / 2;

  // 3D Head Yaw & Pitch from transformation matrix (row-major 4x4)
  let yawDeg = 0;
  let pitchDeg = 0;
  if (transformationMatrix && transformationMatrix.length >= 12) {
    const r02 = transformationMatrix[2];
    const r22 = transformationMatrix[10];
    const r12 = transformationMatrix[6];
    yawDeg = Math.atan2(r02, r22) * (180 / Math.PI);
    pitchDeg = Math.asin(Math.max(-1, Math.min(1, -r12))) * (180 / Math.PI);
  } else if (landmarks[1] && landmarks[234] && landmarks[454]) {
    // Geometric fallback from nose tip relative to left/right cheek edges
    const leftDist = Math.abs(landmarks[1].x - landmarks[234].x);
    const rightDist = Math.abs(landmarks[454].x - landmarks[1].x);
    const total = Math.max(1e-5, leftDist + rightDist);
    yawDeg = ((leftDist - rightDist) / total) * 55;
  }

  // 3D depth relief: nose tip (#1) z vs outer eye/cheek plane (#33, #263, #234, #454)
  const nose = landmarks[1] ?? { x: 0.5, y: 0.5, z: 0 };
  const leftEye = landmarks[33] ?? nose;
  const rightEye = landmarks[263] ?? nose;
  const leftCheek = landmarks[234] ?? nose;
  const rightCheek = landmarks[454] ?? nose;

  const interOcular = Math.max(0.01, dist2D(leftEye, rightEye));
  const avgPerimeterZ =
    (leftEye.z + rightEye.z + leftCheek.z + rightCheek.z) / 4;
  const depthReliefRatio = Math.abs(avgPerimeterZ - nose.z) / interOcular;

  // Horizontal asymmetry ratio (shifts strongly with 3D yaw, weak on flat card)
  const leftCheekProj = Math.abs(nose.x - leftCheek.x);
  const rightCheekProj = Math.abs(rightCheek.x - nose.x);
  const earCheekAsymmetry =
    (leftCheekProj - rightCheekProj) / Math.max(0.01, leftCheekProj + rightCheekProj);

  return {
    faceBox,
    yawDeg,
    pitchDeg,
    eyeAspectRatio,
    blendshapeBlink,
    blendshapeSmile,
    depthReliefRatio,
    earCheekAsymmetry,
  };
}

/**
 * Checks whether the detected face is properly centered and sized inside the frame.
 */
export function isFacePositionedInFrame(faceBox: FaceBox): {
  valid: boolean;
  reason?: string;
} {
  if (faceBox.width < 0.14 || faceBox.height < 0.18) {
    return { valid: false, reason: 'Move slightly closer so your face fills the frame.' };
  }
  if (faceBox.width > 0.78 || faceBox.height > 0.88) {
    return { valid: false, reason: 'Move slightly back from the camera.' };
  }
  if (
    faceBox.centerX < 0.22 ||
    faceBox.centerX > 0.78 ||
    faceBox.centerY < 0.18 ||
    faceBox.centerY > 0.82
  ) {
    return { valid: false, reason: 'Position your face inside the frame.' };
  }
  return { valid: true };
}

/**
 * Analyzes transient RGBA frame pixels inside and outside the face ROI for
 * presentation attack signals (static frames, rigid phone motion, specular glare,
 * screen bezel borders, low texture detail, and Moiré frequency artifacts).
 */
export function analyzeFrameAntiSpoof(params: {
  currentRgba: Uint8ClampedArray;
  previousRgba: Uint8ClampedArray | null;
  width: number;
  height: number;
  faceBox: FaceBox;
}): FrameAntiSpoofMetrics {
  const { currentRgba, previousRgba, width, height, faceBox } = params;
  const rx0 = Math.max(2, Math.floor(faceBox.minX * width));
  const ry0 = Math.max(2, Math.floor(faceBox.minY * height));
  const rx1 = Math.min(width - 3, Math.ceil(faceBox.maxX * width));
  const ry1 = Math.min(height - 3, Math.ceil(faceBox.maxY * height));

  let faceDiffSum = 0;
  let faceDiffCount = 0;
  let bgDiffSum = 0;
  let bgDiffCount = 0;

  let glarePixels = 0;
  let facePixels = 0;

  let lapSum = 0;
  let lapSqSum = 0;
  let lapCount = 0;

  let moireOscillations = 0;
  let moireSamples = 0;

  const lumAt = (x: number, y: number, buf: Uint8ClampedArray) => {
    const idx = (y * width + x) * 4;
    return 0.299 * buf[idx] + 0.587 * buf[idx + 1] + 0.114 * buf[idx + 2];
  };

  // Sample every 2nd pixel for high FPS performance
  for (let y = 2; y < height - 2; y += 2) {
    let prevRowSign = 0;
    for (let x = 2; x < width - 2; x += 2) {
      const idx = (y * width + x) * 4;
      const r = currentRgba[idx];
      const g = currentRgba[idx + 1];
      const b = currentRgba[idx + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;

      const insideFace = x >= rx0 && x <= rx1 && y >= ry0 && y <= ry1;

      if (previousRgba) {
        const prevLum = lumAt(x, y, previousRgba);
        const diff = Math.abs(lum - prevLum);
        if (insideFace) {
          faceDiffSum += diff;
          faceDiffCount++;
        } else {
          bgDiffSum += diff;
          bgDiffCount++;
        }
      }

      if (insideFace) {
        facePixels++;
        // Specular glare highlight clipping (typical of phone/tablet glass & glossy prints)
        if (r > 246 && g > 246 && b > 246) {
          glarePixels++;
        }

        // Texture sharpness (discrete 4-neighbor Laplacian)
        const lap =
          4 * lum -
          lumAt(x - 2, y, currentRgba) -
          lumAt(x + 2, y, currentRgba) -
          lumAt(x, y - 2, currentRgba) -
          lumAt(x, y + 2, currentRgba);
        lapSum += lap;
        lapSqSum += lap * lap;
        lapCount++;

        // Alternating high-frequency gradient sign reversals (Moiré / LCD pixel grid cue)
        const gx = lumAt(x + 2, y, currentRgba) - lum;
        const sign = gx > 3 ? 1 : gx < -3 ? -1 : 0;
        if (sign !== 0) {
          if (prevRowSign !== 0 && sign !== prevRowSign) {
            moireOscillations++;
          }
          prevRowSign = sign;
        }
        moireSamples++;
      }
    }
  }

  // Screen bezel / rectangular border detection around the face ROI perimeter
  let strongBorderLines = 0;
  const checkHorizontalLine = (yLine: number) => {
    if (yLine < 2 || yLine >= height - 2) return 0;
    let strongCount = 0;
    let total = 0;
    for (let x = Math.max(4, rx0 - 24); x < Math.min(width - 4, rx1 + 24); x += 3) {
      const grad = Math.abs(lumAt(x, yLine - 2, currentRgba) - lumAt(x, yLine + 2, currentRgba));
      if (grad > 38) strongCount++;
      total++;
    }
    return total > 0 ? strongCount / total : 0;
  };
  const checkVerticalLine = (xLine: number) => {
    if (xLine < 2 || xLine >= width - 2) return 0;
    let strongCount = 0;
    let total = 0;
    for (let y = Math.max(4, ry0 - 24); y < Math.min(height - 4, ry1 + 24); y += 3) {
      const grad = Math.abs(lumAt(xLine - 2, y, currentRgba) - lumAt(xLine + 2, y, currentRgba));
      if (grad > 38) strongCount++;
      total++;
    }
    return total > 0 ? strongCount / total : 0;
  };

  // Probe bands slightly outside the face box where a phone/photo edge typically sits
  const topBand = Math.max(checkHorizontalLine(ry0 - 12), checkHorizontalLine(ry0 - 24));
  const botBand = Math.max(checkHorizontalLine(ry1 + 12), checkHorizontalLine(ry1 + 24));
  const leftBand = Math.max(checkVerticalLine(rx0 - 12), checkVerticalLine(rx0 - 24));
  const rightBand = Math.max(checkVerticalLine(rx1 + 12), checkVerticalLine(rx1 + 24));

  if (topBand > 0.65) strongBorderLines++;
  if (botBand > 0.65) strongBorderLines++;
  if (leftBand > 0.65) strongBorderLines++;
  if (rightBand > 0.65) strongBorderLines++;

  const lapMean = lapCount > 0 ? lapSum / lapCount : 0;
  const lapVariance = lapCount > 0 ? lapSqSum / lapCount - lapMean * lapMean : 0;

  return {
    faceMotionDiff: faceDiffCount > 0 ? faceDiffSum / faceDiffCount : 0,
    bgMotionDiff: bgDiffCount > 0 ? bgDiffSum / bgDiffCount : 0,
    glareRatio: facePixels > 0 ? glarePixels / facePixels : 0,
    laplacianVariance: Math.max(0, lapVariance),
    moireEnergy: moireSamples > 0 ? moireOscillations / moireSamples : 0,
    bezelEdgeScore: strongBorderLines / 4,
  };
}

/**
 * Evaluates full session liveness + presentation attack detection (PAD) metrics.
 * Rejects static images, printed photos, phone-screen replays, and prerecorded loops.
 */
export function evaluatePadSession(summary: SessionPadSummary): PadEvaluationResult {
  const spoofSignals: string[] = [];
  let score = 100;

  if (summary.frameCount < 10) {
    spoofSignals.push('insufficient_live_frames');
    score -= 50;
  }

  // 1. Challenge completion & timing plausibility
  if (summary.challengesCompleted.length < 2) {
    spoofSignals.push('incomplete_liveness_challenges');
    score -= 45;
  } else {
    for (const ch of summary.challengesCompleted) {
      if (ch.durationMs < 220 || ch.durationMs > 30000) {
        spoofSignals.push('out_of_session_timing');
        score -= 35;
      }
    }
  }

  // 2. Static / frozen video detection
  if (summary.maxFaceMotion < 1.35 || summary.avgFaceMotion < 0.45) {
    spoofSignals.push('static_image_detected');
    score -= 45;
  }

  // 3. Rigid planar phone/print shake vs independent facial motion
  if (
    summary.avgFaceMotion > 0 &&
    summary.avgBgMotion > summary.avgFaceMotion * 1.65 &&
    summary.avgBgMotion > 4.0
  ) {
    spoofSignals.push('rigid_planar_motion');
    score -= 30;
  }

  // 4. 3D facial depth & head-turn perspective parallax
  if (summary.avgDepthRelief < 0.14) {
    spoofSignals.push('flat_depth_profile');
    score -= 35;
  }
  if (summary.maxParallaxDelta < 0.04) {
    spoofSignals.push('insufficient_3d_parallax');
    score -= 30;
  }

  // 5. Screen bezel & specular glare / Moiré detection
  if (summary.maxBezelEdgeScore >= 0.75) {
    spoofSignals.push('screen_bezel_detected');
    score -= 35;
  }
  if (summary.avgGlareRatio > 0.14) {
    spoofSignals.push('high_glare_spoof');
    score -= 30;
  }
  if (summary.avgMoireEnergy > 0.34) {
    spoofSignals.push('screen_moire_detected');
    score -= 30;
  }

  // 6. Severe blur / printed-halftone loss of facial micro-texture
  if (summary.avgLaplacianVariance < 14) {
    spoofSignals.push('low_texture_detail');
    score -= 25;
  }

  const boundedScore = Math.max(0, Math.min(99, Math.round(score)));
  const criticalFailure =
    spoofSignals.includes('static_image_detected') ||
    spoofSignals.includes('flat_depth_profile') ||
    spoofSignals.includes('screen_bezel_detected') ||
    spoofSignals.includes('out_of_session_timing') ||
    spoofSignals.includes('incomplete_liveness_challenges');

  const passed = !criticalFailure && boundedScore >= 65;

  return {
    passed,
    padScore: boundedScore,
    livenessConfidence: passed ? Math.min(99.4, Math.max(85, boundedScore + 4.2)) : boundedScore,
    spoofSignals,
    message: passed
      ? 'Live verification successful.'
      : 'Spoofing attempt detected. Please try again.',
  };
}
