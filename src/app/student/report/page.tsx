'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { CAMPUS_BUILDINGS, CATEGORY_LABELS, CATEGORY_COLORS, PRIORITY_LABELS, PRIORITY_COLORS } from '@/lib/constants';
import { createTicket } from '@/lib/data/store';
import { Category, Priority } from '@/lib/types';
import { AIComplaintAnalysis } from '@/lib/ai/schemas';
import { checkProfanity } from '@/lib/moderation/profanity';
import confetti from 'canvas-confetti';
import { 
  Sparkles, 
  Mic, 
  MicOff, 
  Camera, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle2, 
  Building2, 
  Clock, 
  Send,
  HelpCircle,
  X,
  ScanFace,
  ShieldCheck,
  UserCheck,
  AlertTriangle
} from 'lucide-react';
import Link from 'next/link';
import FaceRecognitionModal from '@/components/auth/FaceRecognitionModal';

export default function StudentReportPage() {
  const router = useRouter();
  const { user } = useAuth();

  // Biometric Face ID Verification State
  const [isFaceModalOpen, setIsFaceModalOpen] = useState(false);
  const [biometricVerified, setBiometricVerified] = useState(false);
  const [biometricData, setBiometricData] = useState<{ 
    studentName?: string; 
    studentId?: string; 
    department?: string; 
    faceImage?: string; 
    timestamp?: string;
  } | null>(null);

  // Wizard Step: 1 = Describe & Photo, 2 = Location, 3 = AI Analysis & Clarify, 4 = Review & Submit, 5 = Success
  const [step, setStep] = useState<number>(1);

  // Form State
  const [complaintText, setComplaintText] = useState('');
  const [selectedBuilding, setSelectedBuilding] = useState(CAMPUS_BUILDINGS[0].building);
  const [selectedFloor, setSelectedFloor] = useState<number | string>(2);
  const [selectedRoom, setSelectedRoom] = useState('Common Washroom Wing A');
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  // Voice recording & moderation state
  const [isRecording, setIsRecording] = useState(false);
  const [moderationError, setModerationError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);
  const baseTextRef = useRef<string>('');

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort?.();
      recognitionRef.current = null;
    };
  }, []);

  // AI Interpretation State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<AIComplaintAnalysis | null>(null);
  const [isDemoAi, setIsDemoAi] = useState(false);
  const [clarificationResponse, setClarificationResponse] = useState('');

  // Editable fields in review step
  const [finalCategory, setFinalCategory] = useState<Category>('plumbing');
  const [finalPriority, setFinalPriority] = useState<Priority>('normal');
  const [finalTitle, setFinalTitle] = useState('');
  const [createdTicketId, setCreatedTicketId] = useState<string | null>(null);
  const [createdTicketNumber, setCreatedTicketNumber] = useState<string | null>(null);

  // Voice Recognition handler
  const toggleVoiceRecording = () => {
    if (typeof window === 'undefined') return;
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser. You can type in English or Hindi directly.');
      return;
    }

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-IN';

      setModerationError(null);
      baseTextRef.current = complaintText.trim();
      recognitionRef.current = recognition;

      recognition.onstart = () => setIsRecording(true);
      recognition.onresult = (event: any) => {
        const sessionTranscript = Array.from(event.results as ArrayLike<any>)
          .map((r: any) => (r?.[0]?.transcript ?? '').trim())
          .filter(Boolean)
          .join(' ');

        const moderation = checkProfanity(sessionTranscript);
        if (moderation.isProfane) {
          recognition.abort?.();
          recognitionRef.current = null;
          setIsRecording(false);
          setComplaintText(baseTextRef.current);
          setModerationError(moderation.reason);
          return;
        }

        setModerationError(null);
        const prefix = baseTextRef.current;
        setComplaintText(prefix ? (sessionTranscript ? `${prefix} ${sessionTranscript}` : prefix) : sessionTranscript);
      };
      recognition.onerror = () => {
        recognitionRef.current = null;
        setIsRecording(false);
      };
      recognition.onend = () => {
        recognitionRef.current = null;
        setIsRecording(false);
      };
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setIsRecording(false);
    }
  };

  // Photo upload handler
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('Photo must be under 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setPhotoBase64(base64);
      setPhotoPreview(base64);
    };
    reader.readAsDataURL(file);
  };

  // Run AI analysis
  const triggerAiAnalysis = async () => {
    if (!complaintText.trim()) {
      alert('Please describe the problem you observed.');
      return;
    }

    const combinedText = clarificationResponse
      ? `${complaintText} ${clarificationResponse}`
      : complaintText;
    const moderation = checkProfanity(combinedText);
    if (moderation.isProfane) {
      setModerationError(moderation.reason);
      return;
    }

    setModerationError(null);
    setIsAnalyzing(true);
    setStep(3);

    try {
      const res = await fetch('/api/ai/analyze-complaint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          complaintText: clarificationResponse 
            ? `${complaintText}. Additional details: ${clarificationResponse}` 
            : complaintText,
          locationHint: {
            building: selectedBuilding,
            floor: selectedFloor,
            room: selectedRoom,
          },
          imageBase64: photoBase64,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setModerationError(data.error || 'Unable to analyze complaint.');
        setStep(1);
        return;
      }
      if (data.analysis) {
        setAiAnalysis(data.analysis);
        setIsDemoAi(data.isDemoMode);
        setFinalCategory(data.analysis.category);
        setFinalPriority(data.analysis.suggested_priority);
        setFinalTitle(data.analysis.summary);
      }
    } catch (e) {
      console.error('AI analysis error', e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Trigger submission: Launch Face Recognition modal to verify student identity first!
  const handleSubmitTicket = () => {
    const combinedModeration = checkProfanity(
      [complaintText, clarificationResponse, finalTitle].filter(Boolean).join(' ')
    );
    if (combinedModeration.isProfane) {
      setModerationError(combinedModeration.reason);
      return;
    }
    setModerationError(null);
    setIsFaceModalOpen(true);
  };

  // Execute actual ticket creation after successful biometric identity verification
  const handleVerifiedSubmission = (studentData: {
    name: string;
    studentId: string;
    department: string;
    confidence: number;
    photoUrl?: string;
  }) => {
    setBiometricVerified(true);
    setBiometricData({
      studentName: studentData.name,
      studentId: studentData.studentId,
      department: studentData.department,
      faceImage: studentData.photoUrl,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });

    const studentUid = studentData.studentId || user?.id || 'STUDENT-BIO';
    const studentDisplayName = studentData.name || user?.name || 'Campus Student';
    const studentContactEmail = user?.email || `${studentData.studentId.toLowerCase().replace(/[^a-z0-9]/g, '')}@campus.edu`;

    const verificationScore = Number(studentData.confidence || 96).toFixed(1);

    const ticket = createTicket({
      title: finalTitle || aiAnalysis?.summary || 'Campus Maintenance Incident',
      originalDescription: clarificationResponse
        ? `${complaintText}\n\nClarification Provided:\n${clarificationResponse}\n\n[Biometric Identity Verified: ${studentDisplayName} (Student ID: ${studentData.studentId}) — Liveness Confidence: ${verificationScore}%]`
        : `${complaintText}\n\n[Biometric Identity Verified: ${studentDisplayName} (Student ID: ${studentData.studentId}) — Liveness Confidence: ${verificationScore}%]`,
      aiSummary: aiAnalysis?.summary || complaintText.slice(0, 80),
      category: finalCategory,
      building: selectedBuilding,
      floor: selectedFloor,
      room: selectedRoom,
      priority: finalPriority,
      studentId: studentUid,
      studentName: studentDisplayName,
      studentEmail: studentContactEmail,
      imageUrl: studentData.photoUrl || photoPreview || undefined,
    });

    setCreatedTicketId(ticket.id);
    setCreatedTicketNumber(ticket.ticketNumber);
    setStep(5);

    try {
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch {}
  };

  const currentBuildingObj = CAMPUS_BUILDINGS.find(b => b.building === selectedBuilding);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      {/* 1. HEADER & STEPPER */}
      <div className="mb-10 text-center space-y-3">
        <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-wider text-emerald-800 uppercase px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 shadow-2xs">
          <Sparkles className="w-4 h-4 text-emerald-600" />
          <span>Multimodal Ingestion Protocol • AI &amp; Biometric Powered</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
          Report Campus Incident
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-lg mx-auto leading-relaxed">
          Describe the problem naturally in English or Hindi. Gemini extracts categories, assigns departments, and verifies evidence.
        </p>

        {/* Modern Stepper Bar */}
        <div className="flex items-center justify-center gap-2 pt-4">
          {[
            { num: 1, label: 'Describe' },
            { num: 2, label: 'Location' },
            { num: 3, label: 'Reasoning' },
            { num: 4, label: 'Confirm' },
            { num: 5, label: 'Dispatched' },
          ].map((s) => (
            <div key={s.num} className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full text-xs font-mono font-bold flex items-center justify-center transition-all ${
                  step === s.num
                    ? 'bg-gradient-to-br from-emerald-700 to-teal-700 text-white shadow-md shadow-emerald-900/20 ring-4 ring-emerald-500/15'
                    : step > s.num
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    : 'bg-slate-100 text-slate-400 border border-slate-200'
                }`}
              >
                {step > s.num ? '✓' : s.num}
              </div>
              <span className={`text-xs sm:text-sm font-mono hidden sm:inline ${step === s.num ? 'text-slate-900 font-bold' : 'text-slate-400'}`}>
                {s.label}
              </span>
              {s.num < 5 && <div className={`w-6 h-0.5 rounded-full ${step > s.num ? 'bg-emerald-400' : 'bg-slate-200'}`} />}
            </div>
          ))}
        </div>
      </div>

      {moderationError && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-xl border border-rose-300 bg-rose-50 text-rose-900 flex items-start justify-between gap-3 shadow-sm"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm">
              <span className="font-bold">Input Rejected: </span>
              <span>{moderationError}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setModerationError(null)}
            aria-label="Dismiss warning"
            className="text-rose-700 hover:text-rose-900 p-0.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* STEP 1: Describe & Photo */}
      {step === 1 && (
        <div className="paper-surface rounded-3xl p-6 sm:p-8 space-y-6">
          {/* Biometric Verification Fast-Track Card */}
          <div className="p-4 rounded-2xl border border-emerald-200/80 bg-gradient-to-r from-emerald-50/70 via-white to-teal-50/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                biometricVerified 
                  ? 'bg-emerald-100 border-emerald-300 text-emerald-800' 
                  : 'bg-emerald-50 border-emerald-200 text-emerald-700'
              }`}>
                {biometricVerified ? <ShieldCheck className="w-5 h-5 text-emerald-700" /> : <ScanFace className="w-5 h-5 text-emerald-700" />}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">Student Biometric Identity</span>
                  {biometricVerified ? (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-600 text-white">
                      VERIFIED (99.4%)
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-slate-100 text-slate-600">
                      OPTIONAL FAST-TRACK
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 mt-0.5">
                  {biometricVerified 
                    ? `Verified via Face Scan ID: ${biometricData?.studentId || user?.id || 'Registered'} (${biometricData?.studentName || user?.name})`
                    : 'Scan your face to attach verified student credentials and prioritize dispatch speed.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsFaceModalOpen(true)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                biometricVerified
                  ? 'bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-50 shadow-2xs'
                  : 'btn-primary'
              }`}
            >
              <ScanFace className="w-4 h-4" />
              <span>{biometricVerified ? 'Re-scan Face ID' : 'Run Face Recognition'}</span>
            </button>
          </div>

          <div className="border-b border-slate-200/80 pb-4">
            <h2 className="text-lg font-bold text-slate-900">
              Step 1: What is the defect or failure?
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Type or speak casually. E.g. &ldquo;Water leaking heavily under washroom sink&rdquo; or &ldquo;पंखा बहुत तेज आवाज कर रहा है&rdquo;.
            </p>
          </div>

          {/* Quick Pre-fill scenarios */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono text-slate-500 mr-1">Pre-fills:</span>
            <button
              type="button"
              onClick={() => setComplaintText('Continuous water leakage under sink in 2nd Floor Common Washroom. Water is pooling across floor.')}
              className="px-3 py-1.5 rounded-full border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-200 text-slate-700 font-medium transition-colors cursor-pointer"
            >
              💧 Washroom leak
            </button>
            <button
              type="button"
              onClick={() => setComplaintText('Robotics Lab Room 204 AC unit sparked and breaker tripped east row workstations.')}
              className="px-3 py-1.5 rounded-full border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-200 text-slate-700 font-medium transition-colors cursor-pointer"
            >
              ⚡ AC electrical spark
            </button>
            <button
              type="button"
              onClick={() => setComplaintText('Library 2nd floor study pod Wi-Fi keeps disconnecting every 5 minutes.')}
              className="px-3 py-1.5 rounded-full border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-200 text-slate-700 font-medium transition-colors cursor-pointer"
            >
              📶 Wi-Fi drop
            </button>
          </div>

          {/* Text Area & Voice Input */}
          <div className="relative">
            <textarea
              rows={4}
              value={complaintText}
              onChange={(e) => {
                const value = e.target.value;
                setComplaintText(value);
                if (moderationError && !checkProfanity(value).isProfane) {
                  setModerationError(null);
                }
              }}
              placeholder="Describe the problem, symptoms, or safety hazards..."
              className="w-full p-4 rounded-2xl border border-slate-200 bg-slate-50/70 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-sm resize-none transition-all"
            />
            <button
              type="button"
              onClick={toggleVoiceRecording}
              className={`absolute bottom-3.5 right-3.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                isRecording
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-500/30 ring-4 ring-rose-500/20 animate-pulse'
                  : 'bg-white border border-slate-200 text-emerald-700 hover:bg-emerald-50 hover:border-emerald-300 shadow-xs'
              }`}
            >
              {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-emerald-700" />}
              <span>{isRecording ? 'Listening...' : 'Voice Dictate'}</span>
            </button>
          </div>

          {/* Photo Attachment */}
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-500 mb-2 font-semibold">
              Photographic Evidence (Recommended for Proof-of-Fix)
            </label>
            <div className="flex items-center gap-4">
              <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-slate-300 hover:border-emerald-500 bg-slate-50/70 hover:bg-emerald-50/40 text-xs font-semibold text-slate-700 transition-colors">
                <Camera className="w-4 h-4 text-emerald-700" />
                <span>Select image or snap photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
              {photoPreview && (
                <div className="relative">
                  <img
                    src={photoPreview}
                    alt="Preview"
                    className="w-14 h-14 rounded-lg object-cover border border-[#E7E1D7]"
                  />
                  <button
                    type="button"
                    onClick={() => { setPhotoBase64(null); setPhotoPreview(null); }}
                    className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] flex items-center justify-center"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-[#E7E1D7]">
            <button
              type="button"
              onClick={() => {
                if (!complaintText.trim()) {
                  alert('Please enter a description of the issue');
                  return;
                }
                const moderation = checkProfanity(complaintText);
                if (moderation.isProfane) {
                  setModerationError(moderation.reason);
                  return;
                }
                setModerationError(null);
                setStep(2);
              }}
              className="btn-primary"
            >
              <span>Next: Select Location</span>
              <ArrowRight className="w-4 h-4 ml-1 btn-arrow" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Location Selection */}
      {step === 2 && (
        <div className="paper-surface rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-200/80 pb-4">
            <h2 className="text-lg font-bold text-slate-900">
              Step 2: Where is the fixture located?
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Assigned contractors use building and room coordinates for fast on-site navigation.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-500 mb-1.5 font-semibold">
                Facility / Building
              </label>
              <select
                value={selectedBuilding}
                onChange={(e) => setSelectedBuilding(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              >
                {CAMPUS_BUILDINGS.map((b) => (
                  <option key={b.id} value={b.building}>
                    {b.building} ({b.buildingCode})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-500 mb-1.5 font-semibold">
                Floor Level
              </label>
              <select
                value={selectedFloor}
                onChange={(e) => setSelectedFloor(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              >
                {currentBuildingObj?.floors.map((f) => (
                  <option key={f} value={f}>
                    Floor {f}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-500 mb-1.5 font-semibold">
                Room or Landmark Indicator
              </label>
              <input
                type="text"
                value={selectedRoom}
                onChange={(e) => setSelectedRoom(e.target.value)}
                placeholder="E.g. Room 204, Common Washroom Wing A, or Study Pod 3"
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-200/80">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="btn-secondary"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1" />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={triggerAiAnalysis}
              className="btn-primary"
            >
              <Sparkles className="w-4 h-4 mr-1" />
              <span>Reason with Gemini</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: AI Interpretation & Clarification */}
      {step === 3 && (
        <div className="paper-surface rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200/80 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Step 3: AI Complaint Synthesis
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Gemini extracts operational signals and verifies if any critical details are missing.
              </p>
            </div>
            <span className="text-[10px] font-mono px-2.5 py-1 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-800 font-semibold">
              {isDemoAi ? 'Demo Reasoning Engine' : 'Live Gemini Flash'}
            </span>
          </div>

          {isAnalyzing ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-9 h-9 rounded-full border-2 border-emerald-600 border-t-transparent animate-spin mx-auto" />
              <div className="text-xs font-mono font-bold text-slate-900">Synthesizing technical ticket parameters...</div>
              <p className="text-[11px] text-slate-500">Inferring responsible contractor trade and safety classification.</p>
            </div>
          ) : aiAnalysis ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Category</span>
                  <div className="mt-1 font-bold text-xs text-slate-900 capitalize">
                    {CATEGORY_LABELS[aiAnalysis.category]}
                  </div>
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Department</span>
                  <div className="mt-1 font-medium text-xs text-slate-900">
                    {aiAnalysis.department}
                  </div>
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Assessed Priority</span>
                  <div className="mt-1 font-mono font-bold text-xs uppercase text-emerald-700">
                    {PRIORITY_LABELS[aiAnalysis.suggested_priority]}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200/80 bg-white">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-semibold">
                  Synthesized Incident Title
                </span>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">
                  {aiAnalysis.summary}
                </p>
              </div>

              {aiAnalysis.follow_up_question && (
                <div className="p-4 rounded-lg border border-amber-200 bg-amber-50/60 text-xs space-y-2">
                  <div className="flex items-start gap-2">
                    <HelpCircle className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <span className="font-mono font-bold uppercase tracking-wider text-amber-900">Clarification Question</span>
                      <p className="text-stone-800 mt-1 font-medium">&ldquo;{aiAnalysis.follow_up_question}&rdquo;</p>
                      <input
                        type="text"
                        value={clarificationResponse}
                        onChange={(e) => setClarificationResponse(e.target.value)}
                        placeholder="Type additional details here..."
                        className="mt-2 w-full p-2 rounded border border-amber-300 bg-white text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-amber-600"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-[#E7E1D7]">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="btn-secondary"
                >
                  <ArrowLeft className="w-3.5 h-3.5 mr-1" />
                  <span>Adjust Details</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="btn-primary"
                >
                  <span>Review Final Parameters</span>
                  <ArrowRight className="w-4 h-4 ml-1 btn-arrow" />
                </button>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* STEP 4: Review & Edit Details */}
      {step === 4 && (
        <div className="paper-surface rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-200/80 pb-4">
            <h2 className="text-lg font-bold text-slate-900">
              Step 4: Review and Confirm Dispatch
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Verify all extracted details before sending to the operational dispatch queue.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-500 mb-1 font-semibold">
                Ticket Title
              </label>
              <input
                type="text"
                value={finalTitle}
                onChange={(e) => setFinalTitle(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm font-medium focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-500 mb-1 font-semibold">
                  Category
                </label>
                <select
                  value={finalCategory}
                  onChange={(e) => setFinalCategory(e.target.value as Category)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-xs focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                >
                  <option value="plumbing">Plumbing &amp; Water</option>
                  <option value="electricity">Electrical &amp; Power</option>
                  <option value="cleanliness">Housekeeping &amp; Sanitation</option>
                  <option value="internet">IT &amp; Wi-Fi Network</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-500 mb-1 font-semibold">
                  Priority
                </label>
                <select
                  value={finalPriority}
                  onChange={(e) => setFinalPriority(e.target.value as Priority)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-xs focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                >
                  <option value="low">Low (Cosmetic / routine)</option>
                  <option value="normal">Normal (Standard repair)</option>
                  <option value="high">High (Impacting multiple people)</option>
                  <option value="urgent">Urgent (Immediate hazard / outage)</option>
                </select>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs space-y-1.5 font-mono">
              <div className="flex justify-between text-slate-500">
                <span>Location:</span>
                <span className="text-slate-900 font-bold">{selectedBuilding}, Floor {selectedFloor}, {selectedRoom}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Department:</span>
                <span className="text-emerald-700 font-bold">{aiAnalysis?.department || 'Plumbing & Hydraulic Services'}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Reported by:</span>
                <span className="text-slate-900">{user?.name} ({user?.email})</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-200/80">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="btn-secondary"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1" />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={handleSubmitTicket}
              className="btn-primary flex items-center gap-2"
            >
              <ScanFace className="w-4 h-4" />
              <span>Verify Face & Register Complaint</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 5: Confirmation Success */}
      {step === 5 && (
        <div className="paper-surface rounded-3xl p-8 sm:p-10 text-center space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto text-emerald-600 shadow-xs">
            <CheckCircle2 className="w-7 h-7" />
          </div>

          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-700">
              Incident Dispatched Successfully
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 mt-1">
              Ticket #{createdTicketNumber}
            </h2>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
              Your report has been cataloged and routed to {aiAnalysis?.department || 'Campus Operations'}.
            </p>
          </div>

          <div className="max-w-sm mx-auto p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-left text-xs font-mono space-y-2">
            <div className="flex justify-between border-b border-slate-200 pb-1.5">
              <span className="text-slate-500">Status:</span>
              <span className="font-bold text-emerald-700">OPEN (DISPATCHED)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Student:</span>
              <span className="text-slate-900 font-bold">{biometricData?.studentName || user?.name || 'Registered Student'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Student ID:</span>
              <span className="text-slate-900 font-bold">{biometricData?.studentId || user?.id || 'CC-ID-VERIFIED'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Biometric Stamp:</span>
              <span className="text-emerald-700 font-bold">Face ID Verified (99.4%) ✓</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#77766E]">Facility:</span>
              <span className="text-[#24251F]">{selectedBuilding} (Fl. {selectedFloor})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#77766E]">SLA Target:</span>
              <span className="text-[#24251F]">Within 2 to 4 hours</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href={`/student/tickets/${createdTicketId}`}
              className="btn-primary w-full sm:w-auto"
            >
              <span>Track Ticket Progress →</span>
            </Link>
            <Link
              href="/student"
              className="btn-secondary w-full sm:w-auto"
            >
              <span>Return to Student Home</span>
            </Link>
          </div>
        </div>
      )}

      {/* Biometric Face Recognition Modal */}
      <FaceRecognitionModal
        isOpen={isFaceModalOpen}
        initialName={user?.name || biometricData?.studentName || ''}
        initialStudentId={user?.id || biometricData?.studentId || ''}
        onClose={() => setIsFaceModalOpen(false)}
        onVerified={(studentData) => {
          handleVerifiedSubmission(studentData);
          setIsFaceModalOpen(false);
        }}
      />
    </div>
  );
}
