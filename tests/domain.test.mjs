import test from 'node:test';
import assert from 'node:assert';
import { z } from 'zod';
import { checkProfanity } from '../src/lib/moderation/profanity.ts';
import {
  analyzeFrameAntiSpoof,
  evaluatePadSession,
  extractFaceTelemetry,
  generateRandomizedChallenges,
  isFacePositionedInFrame,
} from '../src/lib/biometrics/liveness.ts';

// 1. Zod Category & Priority Enum Tests
const CategoryEnum = z.enum(['plumbing', 'electricity', 'cleanliness', 'internet']);
const PriorityEnum = z.enum(['low', 'normal', 'high', 'urgent']);
const TicketStatusEnum = z.enum(['open', 'assigned', 'in_progress', 'resolved', 'closed', 'reopened']);

test('Category validation accepts valid categories and rejects invalid', () => {
  assert.strictEqual(CategoryEnum.parse('plumbing'), 'plumbing');
  assert.strictEqual(CategoryEnum.parse('electricity'), 'electricity');
  assert.strictEqual(CategoryEnum.parse('cleanliness'), 'cleanliness');
  assert.strictEqual(CategoryEnum.parse('internet'), 'internet');

  assert.throws(() => CategoryEnum.parse('carpentry'), /Invalid/);
  assert.throws(() => CategoryEnum.parse('food'), /Invalid/);
});

test('Priority validation behaves correctly', () => {
  assert.strictEqual(PriorityEnum.parse('urgent'), 'urgent');
  assert.strictEqual(PriorityEnum.parse('high'), 'high');
  assert.strictEqual(PriorityEnum.parse('normal'), 'normal');
  assert.strictEqual(PriorityEnum.parse('low'), 'low');
  assert.throws(() => PriorityEnum.parse('critical_disaster'), /Invalid/);
});

test('Ticket status transition state machine', () => {
  const allowedTransitions = {
    open: ['assigned', 'closed'],
    assigned: ['in_progress', 'open'],
    in_progress: ['resolved', 'assigned'],
    resolved: ['closed', 'reopened'],
    reopened: ['assigned', 'in_progress'],
    closed: ['reopened'],
  };

  assert.ok(allowedTransitions.open.includes('assigned'));
  assert.ok(allowedTransitions.resolved.includes('closed'));
  assert.ok(allowedTransitions.resolved.includes('reopened'));
  assert.ok(!allowedTransitions.open.includes('resolved'), 'Cannot skip to resolved directly from open');
});

// 2. Department routing test
test('Department routing mappings are exact and non-empty', () => {
  const DEPARTMENT_MAPPINGS = {
    plumbing: 'Plumbing & Hydraulic Services',
    electricity: 'Electrical Infrastructure',
    cleanliness: 'Campus Housekeeping & Sanitation',
    internet: 'IT Network & Systems Operations',
  };

  assert.strictEqual(DEPARTMENT_MAPPINGS.plumbing, 'Plumbing & Hydraulic Services');
  assert.strictEqual(DEPARTMENT_MAPPINGS.electricity, 'Electrical Infrastructure');
  assert.strictEqual(DEPARTMENT_MAPPINGS.cleanliness, 'Campus Housekeeping & Sanitation');
  assert.strictEqual(DEPARTMENT_MAPPINGS.internet, 'IT Network & Systems Operations');
});

// 3. SLA deadline calculations
test('SLA Matrix deadline calculation', () => {
  const SLA_HOURS_MATRIX = {
    plumbing: { urgent: 2, high: 6, normal: 24, low: 48 },
    electricity: { urgent: 1, high: 4, normal: 12, low: 36 },
    cleanliness: { urgent: 3, high: 8, normal: 24, low: 48 },
    internet: { urgent: 2, high: 6, normal: 18, low: 48 },
  };

  const urgentPlumbingHours = SLA_HOURS_MATRIX.plumbing.urgent;
  assert.strictEqual(urgentPlumbingHours, 2);

  const urgentElecHours = SLA_HOURS_MATRIX.electricity.urgent;
  assert.strictEqual(urgentElecHours, 1);

  const now = new Date('2026-10-23T12:00:00Z');
  const deadline = new Date(now.getTime() + urgentPlumbingHours * 3600 * 1000);
  assert.strictEqual(deadline.toISOString(), '2026-10-23T14:00:00.000Z');
});

// 4. AI Complaint Analysis Schema validation
test('AIComplaintAnalysisSchema parses structured output correctly', () => {
  const AIComplaintAnalysisSchema = z.object({
    summary: z.string(),
    category: CategoryEnum,
    department: z.string(),
    issue_details: z.string(),
    location: z.object({
      building: z.string().nullable(),
      floor: z.string().nullable(),
      room: z.string().nullable(),
      area: z.string().nullable(),
    }),
    missing_information: z.array(z.string()),
    follow_up_question: z.string().nullable(),
    suggested_priority: PriorityEnum,
    image_observations: z.array(z.string()),
    safety_concerns: z.array(z.string()),
    confidence: z.number().min(0).max(1),
  });

  const validSample = {
    summary: 'Water pipe leaking in washroom',
    category: 'plumbing',
    department: 'Plumbing & Hydraulic Services',
    issue_details: 'Continuous water drip from underside of basin',
    location: {
      building: 'Tagore Hostel (Block C)',
      floor: '2',
      room: 'Washroom Wing A',
      area: null,
    },
    missing_information: [],
    follow_up_question: null,
    suggested_priority: 'urgent',
    image_observations: ['Puddle on floor'],
    safety_concerns: ['Slip hazard'],
    confidence: 0.95,
  };

  const parsed = AIComplaintAnalysisSchema.parse(validSample);
  assert.strictEqual(parsed.category, 'plumbing');
  assert.strictEqual(parsed.confidence, 0.95);
});

// 5. Duplicate detection scoring logic test
test('Duplicate matching score algorithm calculates accurately', () => {
  function computeScore(newTicket, existing) {
    let score = 0;
    if (newTicket.building === existing.building) score += 35;
    if (newTicket.category === existing.category) score += 25;
    if (newTicket.floor === existing.floor) score += 20;
    if (newTicket.room === existing.room) score += 20;
    return Math.min(score, 99);
  }

  const ticketA = {
    building: 'Tagore Hostel (Block C)',
    category: 'plumbing',
    floor: 2,
    room: 'Washroom Wing A',
  };

  const ticketB = {
    building: 'Tagore Hostel (Block C)',
    category: 'plumbing',
    floor: 2,
    room: 'Washroom Wing A',
  };

  const ticketC = {
    building: 'APJ Abdul Kalam Engineering Quad',
    category: 'electricity',
    floor: 1,
    room: 'Room 101',
  };

  assert.strictEqual(computeScore(ticketA, ticketB), 99);
  assert.strictEqual(computeScore(ticketA, ticketC), 0);
});

// 6. Resolution Assessment Schema validation
test('AIResolutionReviewSchema parses Proof-of-Fix structured verdict', () => {
  const AIResolutionReviewSchema = z.object({
    summary: z.string(),
    visibleChanges: z.array(z.string()),
    remainingConcerns: z.array(z.string()),
    evidenceLimitations: z.array(z.string()),
    verdict: z.enum([
      'Evidence appears consistent with resolution',
      'Evidence is inconclusive',
      'Possible unresolved issue',
      'Manual review required',
    ]),
    confidenceScore: z.number().min(0).max(100),
    recommendation: z.string(),
  });

  const sampleReview = {
    summary: 'Shutoff valve cleanly replaced with new Teflon tape joint.',
    visibleChanges: ['Dry porcelain surface', 'New brass coupling'],
    remainingConcerns: [],
    evidenceLimitations: ['Static photograph does not evaluate continuous high pressure flow'],
    verdict: 'Evidence appears consistent with resolution',
    confidenceScore: 94,
    recommendation: 'Approved for student sign-off.',
  };

  const parsed = AIResolutionReviewSchema.parse(sampleReview);
  assert.strictEqual(parsed.verdict, 'Evidence appears consistent with resolution');
  assert.strictEqual(parsed.confidenceScore, 94);
});

// 7. Profanity & abusive-word moderation tests
test('checkProfanity rejects English, Hinglish, Devanagari, and masked profanity', () => {
  assert.strictEqual(checkProfanity('Water pipe is leaking in washroom').isProfane, false);
  assert.strictEqual(checkProfanity('Classroom glass door and MCB breaker tripped in Block BC').isProfane, false);
  assert.strictEqual(checkProfanity('पंखा बहुत तेज आवाज कर रहा है').isProfane, false);

  assert.strictEqual(checkProfanity('This fucking pipe is broken').isProfane, true);
  assert.strictEqual(checkProfanity('What the f*** is happening here').isProfane, true);
  assert.strictEqual(checkProfanity('f.u.c.k this hostel').isProfane, true);
  assert.strictEqual(checkProfanity('ye chutiya hostel hai').isProfane, true);
  assert.strictEqual(checkProfanity('yaha सब चूतिया बैठे हैं').isProfane, true);
});

// 8. Face Liveness & Presentation Attack Detection (PAD) tests
test('PAD accepts real live 3D session and rejects printed photo, phone screen, and replay attacks', () => {
  // Real person positioning checks
  assert.strictEqual(
    isFacePositionedInFrame({
      minX: 0.3,
      minY: 0.2,
      maxX: 0.7,
      maxY: 0.8,
      width: 0.4,
      height: 0.6,
      centerX: 0.5,
      centerY: 0.5,
    }).valid,
    true
  );
  assert.strictEqual(
    isFacePositionedInFrame({
      minX: 0.01,
      minY: 0.2,
      maxX: 0.2,
      maxY: 0.5,
      width: 0.19,
      height: 0.3,
      centerX: 0.1,
      centerY: 0.35,
    }).valid,
    false
  );

  // Real person PAD session passes
  const challenges = generateRandomizedChallenges();
  assert.strictEqual(challenges.length, 2);
  const now = Date.now();
  const liveSummary = {
    frameCount: 42,
    avgFaceMotion: 3.4,
    maxFaceMotion: 8.2,
    avgBgMotion: 0.7,
    avgGlareRatio: 0.01,
    avgLaplacianVariance: 68,
    avgMoireEnergy: 0.14,
    maxBezelEdgeScore: 0.25,
    avgDepthRelief: 0.36,
    maxParallaxDelta: 0.14,
    challengesCompleted: challenges.map((type, idx) => ({
      type,
      startedAtMs: now - 2500 + idx * 1000,
      completedAtMs: now - 1800 + idx * 1000,
      durationMs: 700,
      peakValue: 0.85,
      baselineValue: 0.2,
      parallaxDelta: 0.14,
    })),
  };

  const liveResult = evaluatePadSession(liveSummary);
  assert.strictEqual(liveResult.passed, true);
  assert.strictEqual(liveResult.message, 'Live verification successful.');

  // Incomplete or out-of-session timing is rejected
  const prematureResult = evaluatePadSession({
    ...liveSummary,
    challengesCompleted: challenges.map((type) => ({
      type,
      startedAtMs: now - 100,
      completedAtMs: now - 50,
      durationMs: 50,
      peakValue: 0.9,
      baselineValue: 0.1,
      parallaxDelta: 0.14,
    })),
  });
  assert.strictEqual(prematureResult.passed, false);
  assert.ok(prematureResult.spoofSignals.includes('out_of_session_timing'));

  // 3D landmark telemetry extraction check
  const sampleLandmarks = Array.from({ length: 478 }, () => ({ x: 0.5, y: 0.5, z: 0 }));
  sampleLandmarks[1] = { x: 0.5, y: 0.55, z: -0.06 }; // protruding nose tip
  sampleLandmarks[33] = { x: 0.38, y: 0.42, z: 0.01 };
  sampleLandmarks[133] = { x: 0.44, y: 0.42, z: 0.01 };
  sampleLandmarks[159] = { x: 0.41, y: 0.41, z: 0.01 };
  sampleLandmarks[145] = { x: 0.41, y: 0.43, z: 0.01 };
  sampleLandmarks[158] = { x: 0.42, y: 0.41, z: 0.01 };
  sampleLandmarks[153] = { x: 0.42, y: 0.43, z: 0.01 };
  sampleLandmarks[362] = { x: 0.56, y: 0.42, z: 0.01 };
  sampleLandmarks[263] = { x: 0.62, y: 0.42, z: 0.01 };
  sampleLandmarks[386] = { x: 0.59, y: 0.41, z: 0.01 };
  sampleLandmarks[374] = { x: 0.59, y: 0.43, z: 0.01 };
  sampleLandmarks[385] = { x: 0.58, y: 0.41, z: 0.01 };
  sampleLandmarks[380] = { x: 0.58, y: 0.43, z: 0.01 };
  sampleLandmarks[234] = { x: 0.32, y: 0.55, z: 0.04 };
  sampleLandmarks[454] = { x: 0.68, y: 0.55, z: 0.04 };

  const telemetry = extractFaceTelemetry({
    landmarks: sampleLandmarks,
    blendshapes: [{ categoryName: 'eyeBlinkLeft', score: 0.6 }, { categoryName: 'eyeBlinkRight', score: 0.6 }],
  });
  assert.ok(telemetry.depthReliefRatio > 0.25);
  assert.strictEqual(telemetry.blendshapeBlink, 0.6);

  // Printed photograph (static + flat depth + low texture) is rejected
  const printedPhotoPad = evaluatePadSession({
    ...liveSummary,
    avgFaceMotion: 0.15,
    maxFaceMotion: 0.4,
    avgDepthRelief: 0.06,
    maxParallaxDelta: 0.01,
    avgLaplacianVariance: 8,
  });
  assert.strictEqual(printedPhotoPad.passed, false);
  assert.strictEqual(printedPhotoPad.message, 'Spoofing attempt detected. Please try again.');
  assert.ok(printedPhotoPad.spoofSignals.includes('static_image_detected'));
  assert.ok(printedPhotoPad.spoofSignals.includes('flat_depth_profile'));

  // Phone screen photograph / video replay (bezel + glare + moire + rigid motion) is rejected
  const phoneScreenPad = evaluatePadSession({
    ...liveSummary,
    avgFaceMotion: 2.2,
    avgBgMotion: 5.5,
    avgGlareRatio: 0.24,
    avgMoireEnergy: 0.42,
    maxBezelEdgeScore: 0.75,
    avgDepthRelief: 0.09,
    maxParallaxDelta: 0.02,
  });
  assert.strictEqual(phoneScreenPad.passed, false);
  assert.ok(phoneScreenPad.spoofSignals.includes('screen_bezel_detected'));
  assert.ok(phoneScreenPad.spoofSignals.includes('high_glare_spoof'));

  // Pixel analyzer detects static frame when identical buffer is passed twice
  const width = 40;
  const height = 40;
  const buf = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < buf.length; i += 4) {
    buf[i] = 250;
    buf[i + 1] = 250;
    buf[i + 2] = 250;
    buf[i + 3] = 255;
  }
  const pixelPad = analyzeFrameAntiSpoof({
    currentRgba: buf,
    previousRgba: buf,
    width,
    height,
    faceBox: {
      minX: 0.2,
      minY: 0.2,
      maxX: 0.8,
      maxY: 0.8,
      width: 0.6,
      height: 0.6,
      centerX: 0.5,
      centerY: 0.5,
    },
  });
  assert.strictEqual(pixelPad.faceMotionDiff, 0);
  assert.strictEqual(pixelPad.glareRatio, 1);
  assert.ok(now > 0);
});
