'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { FilesetResolver, FaceLandmarker } from '@mediapipe/tasks-vision';
import { useAuth } from '@/context/AuthContext';
import {
  analyzeFrameAntiSpoof,
  CHALLENGE_HINTS,
  CHALLENGE_PROMPTS,
  ChallengeCompletionEvidence,
  extractFaceTelemetry,
  isFacePositionedInFrame,
  LivenessChallengeType,
  SessionPadSummary,
} from '@/lib/biometrics/liveness';
import {
  ShieldCheck,
  Scan,
  UserCheck,
  AlertCircle,
  CheckCircle2,
  X,
  RefreshCw,
  User,
  Hash,
  Building,
  Camera,
  ShieldAlert,
  Lock,
  Accessibility,
  Mail,
} from 'lucide-react';

interface FaceRecognitionModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialName?: string;
  initialStudentId?: string;
  onVerified: (studentData: {
    name: string;
    studentId: string;
    department: string;
    confidence: number;
    photoUrl?: string;
  }) => void;
}

type VerificationStage =
  | 'camera_permission'
  | 'live_face_detection'
  | 'liveness_challenge'
  | 'anti_spoofing'
  | 'identity_verification'
  | 'verified'
  | 'failed'
  | 'manual_fallback';

interface ChallengeSessionState {
  challengeId: string;
  nonce: string;
  signature: string;
  challenges: LivenessChallengeType[];
  currentIndex: number;
  challengeStartedAt: number;
  baselineEar: number;
  baselineYaw: number;
  baselineAsym: number;
  baselineSmile: number;
  sawEyeClosed: boolean;
  peakValue: number;
  maxParallaxDelta: number;
  completed: ChallengeCompletionEvidence[];
}

interface PadAccumulator {
  frameCount: number;
  faceMotionSum: number;
  maxFaceMotion: number;
  bgMotionSum: number;
  glareSum: number;
  laplacianSum: number;
  moireSum: number;
  maxBezelScore: number;
  depthReliefSum: number;
  maxParallaxDelta: number;
}

const INITIAL_ACCUMULATOR = (): PadAccumulator => ({
  frameCount: 0,
  faceMotionSum: 0,
  maxFaceMotion: 0,
  bgMotionSum: 0,
  glareSum: 0,
  laplacianSum: 0,
  moireSum: 0,
  maxBezelScore: 0,
  depthReliefSum: 0,
  maxParallaxDelta: 0,
});

export default function FaceRecognitionModal({
  isOpen,
  onClose,
  initialName = '',
  initialStudentId = '',
  onVerified,
}: FaceRecognitionModalProps) {
  const { user, isAuthenticated } = useAuth();

  const videoRef = useRef<HTMLVideoElement>(null);
  const analysisCanvasRef = useRef<HTMLCanvasElement>(null);
  const captureCanvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const landmarkerRef = useRef<FaceLandmarker | null>(null);
  const prevFrameRef = useRef<Uint8ClampedArray | null>(null);
  const lastVideoTimeRef = useRef<number>(-1);
  const sessionRef = useRef<ChallengeSessionState | null>(null);
  const padAccRef = useRef<PadAccumulator>(INITIAL_ACCUMULATOR());
  const isSubmittingRef = useRef<boolean>(false);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [modelReady, setModelReady] = useState(false);
  const [stage, setStage] = useState<VerificationStage>('camera_permission');
  const [statusMessage, setStatusMessage] = useState<string>('Requesting live camera access...');
  const [subHint, setSubHint] = useState<string>('Ensure good front lighting and keep only your face in frame.');
  const [progressPct, setProgressPct] = useState<number>(0);
  const [faceDetectedCount, setFaceDetectedCount] = useState<number>(0);
  const [activeChallenge, setActiveChallenge] = useState<LivenessChallengeType | null>(null);

  // Student identity inputs
  const [studentName, setStudentName] = useState(initialName || user?.name || '');
  const [studentId, setStudentId] = useState(initialStudentId || user?.id || '');
  const [studentDepartment, setStudentDepartment] = useState(
    user?.department || 'Computer Science & Engineering'
  );
  const [inputError, setInputError] = useState('');

  // Accessible manual verification fallback inputs
  const [manualEmail, setManualEmail] = useState(user?.email || '');
  const [manualReason, setManualReason] = useState('Camera unavailable or accessibility accommodation');
  const [manualLoading, setManualLoading] = useState(false);

  const stopCameraAndLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    prevFrameRef.current = null;
    lastVideoTimeRef.current = -1;
    sessionRef.current = null;
    padAccRef.current = INITIAL_ACCUMULATOR();
    isSubmittingRef.current = false;
    setCameraActive(false);
  }, []);

  const loadFaceLandmarker = useCallback(async () => {
    if (landmarkerRef.current) {
      setModelReady(true);
      return landmarkerRef.current;
    }
    const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm');
    const landmarker = await FaceLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: '/mediapipe/face_landmarker.task',
        delegate: 'CPU',
      },
      runningMode: 'VIDEO',
      numFaces: 3,
      outputFaceBlendshapes: true,
      outputFacialTransformationMatrixes: true,
    });
    landmarkerRef.current = landmarker;
    setModelReady(true);
    return landmarker;
  }, []);

  const startLiveCamera = useCallback(async () => {
    setCameraError(null);
    setStage('camera_permission');
    setStatusMessage('Requesting live camera access...');
    setSubHint('Allow webcam or front camera permission to start liveness check.');
    setProgressPct(10);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setCameraActive(false);
      setCameraError('Live camera API is unavailable in this browser. Use the accessible manual alternative below.');
      setStage('failed');
      setStatusMessage('Camera unavailable.');
      return;
    }

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });

      const videoTrack = mediaStream.getVideoTracks()[0];
      if (!videoTrack || videoTrack.readyState !== 'live') {
        mediaStream.getTracks().forEach((t) => t.stop());
        setCameraError('No active live video stream detected.');
        setStage('failed');
        return;
      }

      streamRef.current = mediaStream;
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        await videoRef.current.play();
      }
      setCameraActive(true);
      setStage('live_face_detection');
      setStatusMessage('Position your face inside the frame.');
      setSubHint('Loading real-time 3D facial landmark model...');
      setProgressPct(20);

      await loadFaceLandmarker();
      setSubHint('Enter your credentials below and start live verification.');
    } catch (err: any) {
      setCameraActive(false);
      const errName = err?.name || '';
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        setCameraError('Camera permission denied. Please allow camera access or use the accessible manual alternative.');
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        setCameraError('No webcam or front camera found on this device.');
      } else if (errName === 'NotReadableError') {
        setCameraError('Camera is currently in use by another application.');
      } else {
        setCameraError('Unable to access live camera stream.');
      }
      setStage('failed');
      setStatusMessage('Camera permission required.');
    }
  }, [loadFaceLandmarker]);

  useEffect(() => {
    if (isOpen) {
      if (initialName) setStudentName(initialName);
      else if (user?.name) setStudentName(user.name);
      if (initialStudentId) setStudentId(initialStudentId);
      else if (user?.id) setStudentId(user.id);
      if (user?.email) setManualEmail(user.email);
    }
  }, [isOpen, initialName, initialStudentId, user]);

  useEffect(() => {
    if (isOpen) {
      setInputError('');
      setActiveChallenge(null);
      if (isAuthenticated) {
        startLiveCamera();
      }
    } else {
      stopCameraAndLoop();
    }

    return () => {
      stopCameraAndLoop();
    };
  }, [isOpen, isAuthenticated, startLiveCamera, stopCameraAndLoop]);

  useEffect(() => {
    return () => {
      landmarkerRef.current?.close();
      landmarkerRef.current = null;
    };
  }, []);

  const submitLiveVerification = useCallback(async () => {
    const sess = sessionRef.current;
    const acc = padAccRef.current;
    if (!sess || isSubmittingRef.current) return;
    isSubmittingRef.current = true;

    setStage('anti_spoofing');
    setStatusMessage('Checking liveness...');
    setSubHint('Validating 3D depth parallax, motion cues, and anti-spoofing signals.');
    setProgressPct(85);

    const n = Math.max(1, acc.frameCount);
    const padSummary: SessionPadSummary = {
      frameCount: acc.frameCount,
      avgFaceMotion: acc.faceMotionSum / n,
      maxFaceMotion: acc.maxFaceMotion,
      avgBgMotion: acc.bgMotionSum / n,
      avgGlareRatio: acc.glareSum / n,
      avgLaplacianVariance: acc.laplacianSum / n,
      avgMoireEnergy: acc.moireSum / n,
      maxBezelEdgeScore: acc.maxBezelScore,
      avgDepthRelief: acc.depthReliefSum / n,
      maxParallaxDelta: acc.maxParallaxDelta,
      challengesCompleted: sess.completed,
    };

    try {
      setStage('identity_verification');
      const res = await fetch('/api/biometrics/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'live_pad',
          challengeId: sess.challengeId,
          nonce: sess.nonce,
          signature: sess.signature,
          studentName: studentName.trim(),
          studentId: studentId.trim(),
          department: studentDepartment.trim(),
          padSummary,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.verified) {
        setStage('failed');
        setStatusMessage(data.error || 'Spoofing attempt detected. Please try again.');
        setSubHint('Ensure you are live in front of the camera without photos, screens, or video replays.');
        setProgressPct(0);
        isSubmittingRef.current = false;
        return;
      }

      // Capture single transient verification thumbnail only after passing liveness & PAD
      let photoData: string | undefined;
      if (videoRef.current && captureCanvasRef.current) {
        const video = videoRef.current;
        const capCanvas = captureCanvasRef.current;
        capCanvas.width = video.videoWidth || 480;
        capCanvas.height = video.videoHeight || 360;
        const ctx = capCanvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, capCanvas.width, capCanvas.height);
          photoData = capCanvas.toDataURL('image/jpeg', 0.85);
        }
      }

      setStage('verified');
      setStatusMessage('Live verification successful.');
      setSubHint('Identity and real-time liveness confirmed.');
      setProgressPct(100);

      const verifiedConfidence = Number(data.confidence || 96.5);
      setTimeout(() => {
        onVerified({
          name: studentName.trim(),
          studentId: studentId.trim(),
          department: studentDepartment.trim(),
          confidence: verifiedConfidence,
          photoUrl: photoData,
        });
        stopCameraAndLoop();
        onClose();
      }, 1200);
    } catch {
      setStage('failed');
      setStatusMessage('Spoofing attempt detected. Please try again.');
      setSubHint('Verification request failed. Please retry live verification.');
      isSubmittingRef.current = false;
    }
  }, [onClose, onVerified, stopCameraAndLoop, studentDepartment, studentId, studentName]);

  const runDetectionFrame = useCallback(() => {
    const video = videoRef.current;
    const landmarker = landmarkerRef.current;
    const canvas = analysisCanvasRef.current;
    const sess = sessionRef.current;

    if (!video || !landmarker || !canvas || !sess || isSubmittingRef.current) {
      return;
    }

    if (video.readyState >= 2 && video.currentTime !== lastVideoTimeRef.current) {
      lastVideoTimeRef.current = video.currentTime;
      const nowMs = performance.now();
      const result = landmarker.detectForVideo(video, nowMs);
      const faces = result.faceLandmarks || [];
      setFaceDetectedCount(faces.length);

      if (faces.length === 0) {
        setStage('live_face_detection');
        setStatusMessage('Position your face inside the frame.');
        setSubHint('No face visible. Look directly at the webcam.');
        rafRef.current = requestAnimationFrame(runDetectionFrame);
        return;
      }

      if (faces.length > 1) {
        setStage('live_face_detection');
        setStatusMessage('Multiple faces detected. Ensure only one person is visible.');
        setSubHint('Ask others to step out of the camera frame.');
        rafRef.current = requestAnimationFrame(runDetectionFrame);
        return;
      }

      const landmarks = faces[0];
      const matrix = result.facialTransformationMatrixes?.[0]?.data ?? null;
      const blendshapes = result.faceBlendshapes?.[0]?.categories ?? [];

      const telemetry = extractFaceTelemetry({
        landmarks,
        transformationMatrix: matrix,
        blendshapes,
      });

      const posCheck = isFacePositionedInFrame(telemetry.faceBox);
      if (!posCheck.valid) {
        setStage('live_face_detection');
        setStatusMessage('Position your face inside the frame.');
        setSubHint(posCheck.reason || 'Center your face inside the reticle.');
        rafRef.current = requestAnimationFrame(runDetectionFrame);
        return;
      }

      // Draw compact frame to offscreen canvas for transient pixel-level PAD metrics
      const aWidth = 240;
      const aHeight = 180;
      canvas.width = aWidth;
      canvas.height = aHeight;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(video, 0, 0, aWidth, aHeight);
        const frameData = ctx.getImageData(0, 0, aWidth, aHeight).data;
        const padMetrics = analyzeFrameAntiSpoof({
          currentRgba: frameData,
          previousRgba: prevFrameRef.current,
          width: aWidth,
          height: aHeight,
          faceBox: telemetry.faceBox,
        });
        // Store transient copy of current frame only in RAM for next diff
        prevFrameRef.current = new Uint8ClampedArray(frameData);

        const acc = padAccRef.current;
        acc.frameCount += 1;
        acc.faceMotionSum += padMetrics.faceMotionDiff;
        acc.maxFaceMotion = Math.max(acc.maxFaceMotion, padMetrics.faceMotionDiff);
        acc.bgMotionSum += padMetrics.bgMotionDiff;
        acc.glareSum += padMetrics.glareRatio;
        acc.laplacianSum += padMetrics.laplacianVariance;
        acc.moireSum += padMetrics.moireEnergy;
        acc.maxBezelScore = Math.max(acc.maxBezelScore, padMetrics.bezelEdgeScore);
        acc.depthReliefSum += telemetry.depthReliefRatio;
      }

      // Evaluate current randomized liveness challenge
      const currentType = sess.challenges[sess.currentIndex];
      if (!currentType) {
        void submitLiveVerification();
        return;
      }

      setStage('liveness_challenge');
      setActiveChallenge(currentType);
      setStatusMessage(CHALLENGE_PROMPTS[currentType]);
      setSubHint(CHALLENGE_HINTS[currentType]);

      const wallNow = Date.now();
      if (sess.challengeStartedAt === 0) {
        sess.challengeStartedAt = wallNow;
        sess.baselineEar = telemetry.eyeAspectRatio;
        sess.baselineYaw = telemetry.yawDeg;
        sess.baselineAsym = telemetry.earCheekAsymmetry;
        sess.baselineSmile = telemetry.blendshapeSmile;
        sess.sawEyeClosed = false;
        sess.peakValue = 0;
        sess.maxParallaxDelta = 0;
      }

      const parallaxDelta = Math.abs(telemetry.earCheekAsymmetry - sess.baselineAsym);
      sess.maxParallaxDelta = Math.max(sess.maxParallaxDelta, parallaxDelta);
      padAccRef.current.maxParallaxDelta = Math.max(
        padAccRef.current.maxParallaxDelta,
        parallaxDelta
      );

      let completedThisChallenge = false;

      if (currentType === 'blink') {
        const isClosed =
          telemetry.blendshapeBlink >= 0.45 ||
          telemetry.eyeAspectRatio < Math.min(0.21, sess.baselineEar * 0.78);
        const isReopened =
          telemetry.blendshapeBlink < 0.25 &&
          telemetry.eyeAspectRatio >= Math.max(0.22, sess.baselineEar * 0.85);

        sess.peakValue = Math.max(sess.peakValue, telemetry.blendshapeBlink);
        if (isClosed) {
          sess.sawEyeClosed = true;
        } else if (sess.sawEyeClosed && isReopened && wallNow - sess.challengeStartedAt >= 250) {
          completedThisChallenge = true;
        }
      } else if (currentType === 'smile') {
        sess.peakValue = Math.max(sess.peakValue, telemetry.blendshapeSmile);
        if (
          telemetry.blendshapeSmile >= 0.35 &&
          telemetry.blendshapeSmile - sess.baselineSmile >= 0.18 &&
          wallNow - sess.challengeStartedAt >= 300
        ) {
          completedThisChallenge = true;
        }
      } else if (currentType === 'turn_left' || currentType === 'turn_right') {
        const yawDelta = Math.abs(telemetry.yawDeg - sess.baselineYaw);
        sess.peakValue = Math.max(sess.peakValue, yawDelta);
        if (
          yawDelta >= 12 &&
          sess.maxParallaxDelta >= 0.045 &&
          wallNow - sess.challengeStartedAt >= 300
        ) {
          completedThisChallenge = true;
        }
      }

      if (completedThisChallenge) {
        sess.completed.push({
          type: currentType,
          startedAtMs: sess.challengeStartedAt,
          completedAtMs: wallNow,
          durationMs: wallNow - sess.challengeStartedAt,
          peakValue: sess.peakValue,
          baselineValue:
            currentType === 'blink'
              ? sess.baselineEar
              : currentType === 'smile'
              ? sess.baselineSmile
              : sess.baselineYaw,
          parallaxDelta: sess.maxParallaxDelta,
        });

        sess.currentIndex += 1;
        sess.challengeStartedAt = 0;

        const pct = Math.min(75, 25 + Math.round((sess.currentIndex / sess.challenges.length) * 50));
        setProgressPct(pct);

        if (sess.currentIndex >= sess.challenges.length) {
          void submitLiveVerification();
          return;
        }
      }
    }

    rafRef.current = requestAnimationFrame(runDetectionFrame);
  }, [submitLiveVerification]);

  const startLiveLivenessSession = async () => {
    if (!studentName.trim() || !studentId.trim()) {
      setInputError('Please enter your Student Name and Student ID / Roll Number before verifying.');
      return;
    }
    if (!cameraActive) {
      setInputError('A live webcam or front camera stream is required for face verification.');
      return;
    }
    setInputError('');

    try {
      const landmarker = await loadFaceLandmarker();
      if (!landmarker) {
        setStage('failed');
        setStatusMessage('Unable to initialize face liveness model.');
        return;
      }

      const res = await fetch('/api/biometrics/challenge', {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok || !data.challengeId) {
        setStage('failed');
        setStatusMessage(data.error || 'Authentication required to start liveness check.');
        return;
      }

      padAccRef.current = INITIAL_ACCUMULATOR();
      prevFrameRef.current = null;
      isSubmittingRef.current = false;
      sessionRef.current = {
        challengeId: data.challengeId,
        nonce: data.nonce,
        signature: data.signature,
        challenges: data.challenges,
        currentIndex: 0,
        challengeStartedAt: 0,
        baselineEar: 0.3,
        baselineYaw: 0,
        baselineAsym: 0,
        baselineSmile: 0,
        sawEyeClosed: false,
        peakValue: 0,
        maxParallaxDelta: 0,
        completed: [],
      };

      setProgressPct(25);
      setStage('live_face_detection');
      setStatusMessage('Position your face inside the frame.');
      setSubHint('Starting live 3D landmark & anti-spoofing session...');

      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      rafRef.current = requestAnimationFrame(runDetectionFrame);
    } catch {
      setStage('failed');
      setStatusMessage('Failed to initialize live verification session.');
    }
  };

  const handleManualFallbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInputError('');
    if (!studentName.trim() || !studentId.trim() || !manualEmail.trim()) {
      setInputError('Please enter your Name, Student ID, and registered university email.');
      return;
    }

    setManualLoading(true);
    try {
      const res = await fetch('/api/biometrics/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'manual_fallback',
          studentName: studentName.trim(),
          studentId: studentId.trim(),
          department: studentDepartment.trim(),
          registeredEmail: manualEmail.trim(),
          accessibilityReason: manualReason.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.verified) {
        setInputError(data.error || 'Manual verification could not be confirmed.');
        setManualLoading(false);
        return;
      }

      setManualLoading(false);
      setStage('verified');
      setStatusMessage('Accessible manual verification confirmed.');
      setTimeout(() => {
        onVerified({
          name: studentName.trim(),
          studentId: studentId.trim(),
          department: studentDepartment.trim(),
          confidence: 100,
        });
        stopCameraAndLoop();
        onClose();
      }, 900);
    } catch {
      setManualLoading(false);
      setInputError('Unable to complete manual verification.');
    }
  };

  if (!isOpen) return null;

  const isRunningSession =
    stage === 'liveness_challenge' ||
    stage === 'anti_spoofing' ||
    stage === 'identity_verification';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-lg bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden text-slate-900 my-auto">
        {/* Top Header */}
        <div className="p-5 border-b border-slate-200/80 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center text-white shadow-sm">
              <Scan className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold tracking-tight text-slate-900">
                  Live Face Liveness Verification
                </h3>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  ANTI-SPOOF PAD
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                3D facial depth, randomized challenge, and screen/photo attack protection.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              stopCameraAndLoop();
              onClose();
            }}
            aria-label="Close biometric verification"
            className="p-1.5 rounded-xl hover:bg-slate-200/70 text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Gate if user is not signed in */}
        {!isAuthenticated ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto text-emerald-700">
              <Lock className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h4 className="text-lg font-bold text-slate-900">Sign In Required</h4>
              <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto">
                Biometric verification APIs are protected. Please sign in to your CampusConnect account before starting live verification.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary text-xs"
              >
                Close
              </button>
              <Link
                href="/login?role=student"
                onClick={onClose}
                className="btn-primary text-xs"
              >
                Go to Sign In
              </Link>
            </div>
          </div>
        ) : stage === 'manual_fallback' ? (
          /* Accessible Manual Verification Alternative */
          <form onSubmit={handleManualFallbackSubmit} className="p-6 space-y-4">
            <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 text-xs text-sky-900 flex items-start gap-2.5">
              <Accessibility className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-bold">Accessible Manual Verification Alternative</strong>
                <span className="text-sky-800">
                  For users without a working camera or requiring accessibility support. Confirm your signed-in university account email.
                </span>
              </div>
            </div>

            {inputError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{inputError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Student Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Student ID *
                </label>
                <input
                  type="text"
                  required
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-mono text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Confirmed University Email *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="email"
                  required
                  value={manualEmail}
                  onChange={(e) => setManualEmail(e.target.value)}
                  placeholder="Must match signed-in account email"
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Reason (Optional)
              </label>
              <input
                type="text"
                value={manualReason}
                onChange={(e) => setManualReason(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-600"
              />
            </div>

            <div className="pt-2 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setInputError('');
                  startLiveCamera();
                }}
                className="btn-secondary text-xs"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Back to Live Camera</span>
              </button>
              <button
                type="submit"
                disabled={manualLoading}
                className="btn-primary text-xs"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{manualLoading ? 'Confirming...' : 'Confirm Manual Identity'}</span>
              </button>
            </div>
          </form>
        ) : (
          <>
            {/* Live Video Viewport */}
            <div className="relative bg-slate-950 aspect-[16/10] sm:aspect-[16/9] flex items-center justify-center overflow-hidden">
              <video
                ref={videoRef}
                playsInline
                muted
                className={`w-full h-full object-cover scale-x-[-1] ${cameraActive ? 'block' : 'hidden'}`}
              />
              <canvas ref={analysisCanvasRef} className="hidden" />
              <canvas ref={captureCanvasRef} className="hidden" />

              {/* Camera Error / Unavailable State */}
              {!cameraActive && (
                <div className="text-center p-6 space-y-3 z-10 max-w-sm">
                  <div className="w-14 h-14 rounded-2xl border border-rose-400/40 bg-rose-500/15 flex items-center justify-center mx-auto text-rose-300">
                    <Camera className="w-7 h-7" />
                  </div>
                  <div className="text-xs font-mono text-slate-200 space-y-1">
                    <p className="font-bold text-white">Live Camera Required</p>
                    <p className="text-slate-300 leading-relaxed">
                      {cameraError || 'Waiting for live camera stream...'}
                    </p>
                  </div>
                  <div className="flex items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={startLiveCamera}
                      className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-mono font-semibold border border-white/20 cursor-pointer"
                    >
                      Retry Camera
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        stopCameraAndLoop();
                        setStage('manual_fallback');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 text-xs font-mono font-semibold border border-sky-400/30 cursor-pointer"
                    >
                      Manual Alternative
                    </button>
                  </div>
                </div>
              )}

              {/* Live Liveness HUD Overlay */}
              {cameraActive && (
                <div className="absolute inset-0 pointer-events-none p-4 flex flex-col justify-between">
                  {/* Top HUD */}
                  <div className="flex justify-between items-start text-[11px] font-mono text-slate-100">
                    <div className="bg-slate-950/70 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/15">
                      <span className="text-slate-400 mr-1.5">FACES:</span>
                      <span className={faceDetectedCount === 1 ? 'text-emerald-400 font-bold' : 'text-amber-300 font-bold'}>
                        {faceDetectedCount}
                      </span>
                    </div>
                    <div className="bg-slate-950/70 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/15">
                      <span className="text-slate-400 mr-1.5">SENSOR:</span>
                      <span className="text-emerald-400 font-bold">
                        {modelReady ? '3D PAD ACTIVE' : 'LOADING...'}
                      </span>
                    </div>
                  </div>

                  {/* Center Face Reticle */}
                  <div
                    className={`relative w-44 h-48 sm:w-48 sm:h-52 mx-auto border-2 rounded-3xl flex items-center justify-center transition-colors ${
                      stage === 'verified'
                        ? 'border-emerald-400 bg-emerald-500/10'
                        : stage === 'failed'
                        ? 'border-rose-400 bg-rose-500/10'
                        : isRunningSession
                        ? 'border-sky-300/60'
                        : 'border-white/30'
                    }`}
                  >
                    <div className="absolute -top-1 -left-1 w-5 h-5 border-t-2 border-l-2 border-emerald-400 rounded-tl-md" />
                    <div className="absolute -top-1 -right-1 w-5 h-5 border-t-2 border-r-2 border-emerald-400 rounded-tr-md" />
                    <div className="absolute -bottom-1 -left-1 w-5 h-5 border-b-2 border-l-2 border-emerald-400 rounded-bl-md" />
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 border-b-2 border-r-2 border-emerald-400 rounded-br-md" />

                    {stage === 'verified' && (
                      <div className="w-16 h-16 rounded-full bg-emerald-500/25 border-2 border-emerald-400 flex items-center justify-center text-emerald-300">
                        <CheckCircle2 className="w-8 h-8" />
                      </div>
                    )}
                    {stage === 'failed' && (
                      <div className="w-16 h-16 rounded-full bg-rose-500/25 border-2 border-rose-400 flex items-center justify-center text-rose-300">
                        <ShieldAlert className="w-8 h-8" />
                      </div>
                    )}
                  </div>

                  {/* Bottom Live Prompt Banner */}
                  <div className="bg-slate-950/80 backdrop-blur-md px-3.5 py-2.5 rounded-xl border border-white/15 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-bold ${
                          stage === 'failed'
                            ? 'text-rose-300'
                            : stage === 'verified'
                            ? 'text-emerald-300'
                            : 'text-white'
                        }`}
                      >
                        {statusMessage}
                      </span>
                      <span className="text-[10px] font-mono text-emerald-300 font-bold">
                        {progressPct}%
                      </span>
                    </div>
                    <div className="w-full h-1 rounded-full bg-white/15 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          stage === 'failed' ? 'bg-rose-500' : 'bg-emerald-400'
                        }`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    <p className="text-[10px] font-mono text-slate-300">{subHint}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Credentials & Controls Section */}
            <div className="p-5 space-y-4 bg-white">
              {stage === 'verified' ? (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3.5">
                  <ShieldCheck className="w-7 h-7 text-emerald-700 shrink-0" />
                  <div className="space-y-0.5">
                    <h4 className="text-sm font-bold text-emerald-950">
                      Live verification successful.
                    </h4>
                    <p className="text-xs text-emerald-800 font-mono">
                      {studentName} • ID: {studentId} • 3D Liveness &amp; PAD Verified
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-emerald-800">
                      <UserCheck className="w-4 h-4 text-emerald-700" />
                      <span>Student Verification Credentials</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        stopCameraAndLoop();
                        setStage('manual_fallback');
                      }}
                      className="text-[11px] font-mono font-semibold text-sky-700 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Accessibility className="w-3.5 h-3.5" />
                      <span>Accessible Manual Alternative</span>
                    </button>
                  </div>

                  {stage === 'failed' && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start gap-2">
                      <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold">{statusMessage}</div>
                        <div className="text-[11px] text-rose-700 mt-0.5">{subHint}</div>
                      </div>
                    </div>
                  )}

                  {inputError && (
                    <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{inputError}</span>
                    </div>
                  )}

                  {activeChallenge && isRunningSession && (
                    <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 text-xs font-mono flex items-center justify-between">
                      <span>Active Challenge: <strong>{CHALLENGE_PROMPTS[activeChallenge]}</strong></span>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-sky-700" />
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500 mb-1">
                        Student Full Name *
                      </label>
                      <div className="relative">
                        <User className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
                        <input
                          type="text"
                          value={studentName}
                          onChange={(e) => setStudentName(e.target.value)}
                          disabled={isRunningSession}
                          placeholder="e.g. Ananya Roy"
                          className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 font-medium focus:outline-none focus:bg-white focus:border-emerald-600 disabled:opacity-60"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500 mb-1">
                        Student ID / Roll No *
                      </label>
                      <div className="relative">
                        <Hash className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
                        <input
                          type="text"
                          value={studentId}
                          onChange={(e) => setStudentId(e.target.value)}
                          disabled={isRunningSession}
                          placeholder="e.g. 2026-CS-084"
                          className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 font-mono font-semibold focus:outline-none focus:bg-white focus:border-emerald-600 disabled:opacity-60"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500 mb-1">
                      Department / Branch
                    </label>
                    <div className="relative">
                      <Building className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
                      <input
                        type="text"
                        value={studentDepartment}
                        onChange={(e) => setStudentDepartment(e.target.value)}
                        disabled={isRunningSession}
                        placeholder="e.g. Computer Science & Engineering"
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-600 disabled:opacity-60"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        stopCameraAndLoop();
                        onClose();
                      }}
                      className="btn-secondary text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={startLiveLivenessSession}
                      disabled={isRunningSession || !cameraActive}
                      className="btn-primary text-xs sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isRunningSession ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Checking liveness...</span>
                        </>
                      ) : (
                        <>
                          <Scan className="w-4 h-4" />
                          <span>{stage === 'failed' ? 'Retry Live Verification' : 'Start Live Face Verification'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
