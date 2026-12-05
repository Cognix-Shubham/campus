'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import LivingCampus from '@/components/campus-3d/LivingCampus';
import FaceRecognitionModal from '@/components/auth/FaceRecognitionModal';
import {
  Building2,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  BrainCircuit,
  Activity,
  ArrowUpRight,
  ScanFace,
  Wrench,
  Layers,
  Cpu,
  Fingerprint,
  Radio,
  FileCheck2,
  XCircle,
} from 'lucide-react';

export default function LandingPage() {
  const [activeWorkflowStep, setActiveWorkflowStep] = useState(0);
  const [isFaceModalOpen, setIsFaceModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'intake' | 'dispatch' | 'verification'>('intake');

  const workflowSteps = [
    {
      num: '01',
      title: 'Multimodal Intake',
      role: 'Student Desk',
      summary: 'Voice dictation, photo upload, or natural text in English or Hindi.',
      details: 'Students report broken fixtures without having to decode facility codes or dropdown trees.',
      tag: 'Zero Friction',
    },
    {
      num: '02',
      title: 'Gemini Reasoning',
      role: 'AI Engine',
      summary: 'Extracts trade category, maps department, and evaluates priority.',
      details: 'Identifies missing details and asks a single targeted follow-up question when needed.',
      tag: 'Structured AI',
    },
    {
      num: '03',
      title: 'Spatial Deduplication',
      role: 'Triage Layer',
      summary: 'Cross-checks reports in the same building and floor in real time.',
      details: 'Unifies multiple student complaints into one incident to prevent duplicated contractor dispatches.',
      tag: 'Resource Saving',
    },
    {
      num: '04',
      title: 'Smart Dispatch',
      role: 'Operations Engine',
      summary: 'Algorithmic matching by trade qualification, proximity, and queue.',
      details: 'Dispatches available specialists with transparent suitability scores and reasoning bullets.',
      tag: 'Optimal Queue',
    },
    {
      num: '05',
      title: 'Proof-of-Fix Verification',
      role: 'Quality Assurance',
      summary: 'Technician uploads post-repair photo; Gemini compares pre/post fix.',
      details: 'Requires student sign-off with 5-star rating before a ticket is permanently closed.',
      tag: 'Guaranteed Repair',
    },
    {
      num: '06',
      title: 'Recurrence Radar',
      role: 'Preventive Intelligence',
      summary: 'Detects chronic infrastructure fatigue across dorms and lecture halls.',
      details: 'Transitions campus operations from reactive emergency patching to proactive scheduled maintenance.',
      tag: 'Proactive Audits',
    },
  ];

  return (
    <div className="relative min-h-screen space-y-20 pb-20 overflow-x-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative pt-10 sm:pt-14 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Bold Headline & Actions */}
            <div className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-emerald-50/90 border border-emerald-200/80 text-emerald-800 text-xs font-semibold tracking-wide uppercase shadow-xs">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600" />
                </span>
                <span>Live Campus Operations • 3D Digital Twin</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight text-slate-900 leading-[1.08]">
                Every campus issue deserves a{' '}
                <span className="bg-gradient-to-r from-emerald-700 via-teal-600 to-cyan-600 bg-clip-text text-transparent">
                  smarter answer.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-lg">
                CampusConnect transforms unstructured student complaints into trackable action—powered by a live Three.js campus twin, Gemini multimodal vision, and verified repairs.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/student/report"
                  className="btn-primary px-6 py-3 text-sm sm:text-base"
                >
                  <span>Report Campus Issue</span>
                  <ArrowRight className="w-4 h-4 ml-1 btn-arrow" />
                </Link>

                <button
                  type="button"
                  onClick={() => setIsFaceModalOpen(true)}
                  className="btn-secondary px-4 py-3 text-sm sm:text-base"
                >
                  <ScanFace className="w-4 h-4 text-emerald-700" />
                  <span>Face ID Clearance</span>
                </button>

                <a
                  href="#operations-matrix"
                  className="px-4 py-3 rounded-xl text-sm font-semibold text-slate-600 hover:text-emerald-800 hover:bg-emerald-50/60 transition-colors"
                >
                  Explore Matrix →
                </a>
              </div>

              {/* Elevated KPI Pill Strip */}
              <div className="pt-4 grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-white/90 border border-slate-200/80 shadow-xs">
                  <div className="text-xl sm:text-2xl font-extrabold text-slate-900 tabular-nums">
                    2.4<span className="text-xs font-medium text-slate-500 ml-1">hrs</span>
                  </div>
                  <div className="text-[11px] font-mono font-medium text-slate-500 uppercase tracking-wider mt-1">
                    Avg SLA Time
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/90 border border-emerald-200/80 shadow-xs">
                  <div className="text-xl sm:text-2xl font-extrabold text-emerald-700 tabular-nums">
                    94.2<span className="text-xs font-medium text-emerald-600/80 ml-1">%</span>
                  </div>
                  <div className="text-[11px] font-mono font-medium text-slate-500 uppercase tracking-wider mt-1">
                    Deduplicated
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/90 border border-slate-200/80 shadow-xs">
                  <div className="text-xl sm:text-2xl font-extrabold text-slate-900 tabular-nums">
                    100<span className="text-xs font-medium text-slate-500 ml-1">%</span>
                  </div>
                  <div className="text-[11px] font-mono font-medium text-slate-500 uppercase tracking-wider mt-1">
                    Proof Verified
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Signature 3D Living Campus Showcase */}
            <div className="lg:col-span-7">
              <div className="relative rounded-3xl overflow-hidden border border-slate-200/90 shadow-2xl shadow-slate-900/10 bg-white">
                <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 text-slate-200 border-b border-slate-800 text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    <span className="ml-2 text-slate-400">living-campus.webgl</span>
                  </div>
                  <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    INTERACTIVE 3D TWIN
                  </span>
                </div>
                <LivingCampus />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. OPERATIONS MATRIX & INTERACTIVE SHOWCASE */}
      <section id="operations-matrix" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="paper-surface rounded-3xl p-6 sm:p-10 space-y-8">
          {/* Header Row */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-200/80 pb-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 font-mono text-xs font-bold text-emerald-700 uppercase tracking-wider">
                <Cpu className="w-4 h-4 text-emerald-600" />
                <span>Autonomous Operations Architecture</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                Engineered for Zero-Friction Campus Living
              </h2>
              <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
                Experience how unstructured complaints are resolved with precision through multimodal AI, biometric verification, and physical proof.
              </p>
            </div>

            {/* Interactive Switcher Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1.5 rounded-xl border border-slate-200 self-start lg:self-auto">
              <button
                type="button"
                onClick={() => setActiveTab('intake')}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeTab === 'intake'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                1. AI &amp; Biometric Intake
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('dispatch')}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeTab === 'dispatch'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                2. Spatial Smart Dispatch
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('verification')}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeTab === 'verification'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                3. Proof-of-Fix Dual-Key
              </button>
            </div>
          </div>

          {/* Tab Content Display */}
          {activeTab === 'intake' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              <div className="p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:border-emerald-300 hover:bg-white hover:shadow-md transition-all space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-sm">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">Conversational Multimodal Intake</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Voice memos in Hindi or English, raw smartphone photos, or casual text. No cryptic facility dropdowns or category trees needed.
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-200/80 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-500">Input Types:</span>
                  <span className="font-bold text-emerald-700">Voice, Photo, Text (EN/HI)</span>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:border-sky-300 hover:bg-white hover:shadow-md transition-all space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white flex items-center justify-center shadow-sm">
                    <Fingerprint className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">Biometric Student Clearance</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Instant face recognition connects complaints to authenticated campus credentials, eliminating spam reports while fast-tracking urgent fixes.
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-200/80 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-500">Verification Rate:</span>
                  <span className="font-bold text-sky-700">99.4% Student Match</span>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:border-amber-300 hover:bg-white hover:shadow-md transition-all space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center shadow-sm">
                    <Radio className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">Real-Time Deduplication</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    If 15 students in Tagore Hostel report the same main riser leak, Gemini groups them into a single incident cluster with live subscriber updates.
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-200/80 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-500">Bandwidth Saved:</span>
                  <span className="font-bold text-amber-700">94.2% Duplicate Suppression</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'dispatch' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              <div className="p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:border-emerald-300 hover:bg-white hover:shadow-md transition-all space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-sm">
                    <Wrench className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">Certified Trade Matching</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Automatically routes hydraulic leaks to pipefitters, power outages to certified electricians, and router issues to network engineers.
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-200/80 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-500">Trades Covered:</span>
                  <span className="font-bold text-emerald-700">6 Trade Specializations</span>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:border-sky-300 hover:bg-white hover:shadow-md transition-all space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white flex items-center justify-center shadow-sm">
                    <Activity className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">Proximity &amp; Queue Balancing</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Calculates distance from technician current station to the incident room, factoring active queue depth and urgent SLA commitments.
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-200/80 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-500">Response Time:</span>
                  <span className="font-bold text-sky-700">&lt; 15 mins to on-site</span>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:border-violet-300 hover:bg-white hover:shadow-md transition-all space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 text-white flex items-center justify-center shadow-sm">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">Spatial 3D Coordinate Lock</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Incidents are pinned directly to building, floor, wing, and coordinates on the Three.js campus model with live beacon color coding.
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-200/80 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-500">Spatial Precision:</span>
                  <span className="font-bold text-violet-700">Room &amp; Wing Verified</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'verification' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              <div className="p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:border-emerald-300 hover:bg-white hover:shadow-md transition-all space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-sm">
                    <FileCheck2 className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">Pre/Post Photo Inspection</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Technicians cannot mark an issue done without uploading high-resolution visual proof of the physical replacement or repair.
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-200/80 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-500">Verification Mode:</span>
                  <span className="font-bold text-emerald-700">Dual-Key Optical</span>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:border-sky-300 hover:bg-white hover:shadow-md transition-all space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white flex items-center justify-center shadow-sm">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">Student Sign-Off Gate</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    The reporting student receives an immediate push notification to approve the work and rate service quality with 1 to 5 stars.
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-200/80 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-500">Approval Gate:</span>
                  <span className="font-bold text-sky-700">Mandatory Student Review</span>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:border-amber-300 hover:bg-white hover:shadow-md transition-all space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center shadow-sm">
                    <Layers className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">Recurrence Radar Prevention</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Detects chronic equipment breakdowns before they turn into emergencies, prompting capital replacement instead of endless band-aids.
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-200/80 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-500">Asset Health:</span>
                  <span className="font-bold text-amber-700">Preventive Lifecycle</span>
                </div>
              </div>
            </div>
          )}

          {/* Quick Action Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-200/80">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Full end-to-end workflow is live and operable across all campus portals.</span>
            </div>

            <div className="flex items-center gap-3">
              <Link href="/student/report" className="btn-primary text-xs sm:text-sm">
                <span>Report an Issue Now</span>
                <ArrowRight className="w-4 h-4 ml-1 btn-arrow" />
              </Link>
              <Link href="/features" className="btn-secondary text-xs sm:text-sm">
                <span>Explore Features</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. OPERATIONAL COMPARISON: LEGACY VS CAMPUSCONNECT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6 max-w-xl">
          <span className="font-mono text-xs font-bold text-emerald-700 uppercase tracking-wider">
            Operational Comparison
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 mt-1">
            Why traditional campus maintenance fails
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Legacy System */}
          <div className="p-6 sm:p-8 rounded-2xl bg-white/85 border border-rose-200/70 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200/80">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-800">
                Fragmented Legacy Methods
              </h3>
            </div>
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="flex items-start gap-2.5">
                <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <span>Complaints scattered across unmonitored WhatsApp groups, emails, and physical paper logs.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <span>Students forced to guess technical category codes or decipher confusing department dropdowns.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <span>Tickets closed prematurely without photographic proof or student verification.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <span>Dozens of duplicate reports for identical leaks tie up technician phone lines.</span>
              </li>
            </ul>
          </div>

          {/* CampusConnect Operating System */}
          <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/70 border border-emerald-300/80 shadow-md shadow-emerald-900/5 space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-emerald-200/70">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
              <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-emerald-800">
                CampusConnect Operating System
              </h3>
            </div>
            <ul className="space-y-3 text-sm text-slate-800">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Single conversational intake: speak or type naturally in English or Hindi with instant photos.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Gemini multimodal reasoning extracts categories, assigns teams, and asks missing questions.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Proof-of-Fix engine requires photographic comparison and student sign-off before completion.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Automated spatial deduplication clusters concurrent reports into single operational incidents.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 4. STRUCTURED INCIDENT LIFECYCLE */}
      <section id="workflow" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs font-bold text-emerald-700 uppercase tracking-wider">
              Structured Incident Lifecycle
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 mt-1">
              From report to verified physical repair
            </h2>
          </div>
          <Link href="/how-it-works" className="text-xs sm:text-sm font-mono font-semibold text-emerald-700 hover:underline flex items-center gap-1">
            <span>Detailed Lifecycle Protocol</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Interactive Lifecycle Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {workflowSteps.map((s, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveWorkflowStep(idx)}
              className={`text-left p-4 rounded-2xl border transition-all cursor-pointer space-y-2.5 ${
                activeWorkflowStep === idx
                  ? 'bg-gradient-to-b from-emerald-50 to-white border-emerald-500 ring-2 ring-emerald-500/20 shadow-md'
                  : 'bg-white/90 border-slate-200/80 hover:border-slate-300 hover:shadow-sm'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className={`font-mono text-xs font-bold ${activeWorkflowStep === idx ? 'text-emerald-700' : 'text-slate-400'}`}>
                  {s.num}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium">
                  {s.tag}
                </span>
              </div>
              <h4 className="text-sm font-bold text-slate-900">{s.title}</h4>
              <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">{s.summary}</p>
            </button>
          ))}
        </div>

        {/* Selected Step Expanded Drawer */}
        <div className="mt-4 p-5 sm:p-6 rounded-2xl paper-surface flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-700">
              Step {workflowSteps[activeWorkflowStep].num} Deep Dive: {workflowSteps[activeWorkflowStep].title}
            </span>
            <p className="text-sm text-slate-700 max-w-2xl leading-relaxed">
              {workflowSteps[activeWorkflowStep].details}
            </p>
          </div>
          <Link
            href="/student/report"
            className="btn-primary text-xs sm:text-sm shrink-0 self-start sm:self-center"
          >
            <span>Test This Workflow</span>
            <ArrowRight className="w-4 h-4 ml-1 btn-arrow" />
          </Link>
        </div>
      </section>

      {/* 5. CAMPUS BRAIN & PULSE SPATIAL INTELLIGENCE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Campus Brain NLP Console */}
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-emerald-300 text-xs font-mono font-medium shadow-xs">
              <BrainCircuit className="w-4 h-4 text-emerald-400" />
              <span>Campus Brain • Natural Language Query</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              Query your campus like a living database.
            </h2>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Administrators and facility supervisors can query the entire operational history using plain natural language and receive cited telemetry without guessing.
            </p>

            <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl font-mono text-xs sm:text-sm space-y-3 text-slate-200">
              <div className="flex items-center gap-2 text-slate-400">
                <span className="text-emerald-400 font-bold">&gt;</span>
                <span>&quot;Show me unresolved electrical issues in Aryabhatta Hostel&quot;</span>
              </div>
              <div className="pt-3 border-t border-slate-800 space-y-1.5">
                <div className="font-bold text-emerald-400">Found 2 tickets matching criteria:</div>
                <div className="text-slate-300">• CAMPUS-1041: Voltage fluctuation in Room 302 (Dispatched to Amit Verma)</div>
                <div className="text-slate-300">• CAMPUS-1044: Corridor lighting failed on 2nd Floor (SLA: 4h remaining)</div>
              </div>
            </div>

            <div>
              <Link href="/staff/campus-brain" className="btn-secondary text-xs sm:text-sm">
                <span>Try Campus Brain in Command</span>
                <ArrowUpRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
          </div>

          {/* Right: Spatial Telemetry Box */}
          <div className="lg:col-span-6">
            <div className="p-6 sm:p-8 rounded-3xl paper-surface space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200/80">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                    <Activity className="w-4 h-4" />
                  </div>
                  <span className="text-xs sm:text-sm font-mono font-bold uppercase tracking-wider text-slate-900">
                    Campus Pulse Heatmap
                  </span>
                </div>
                <span className="text-xs font-mono text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  Live Telemetry
                </span>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Aggregates ticket density across buildings with spatial risk scoring to prioritize contractor dispatch.
              </p>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-4 bg-amber-50/70 rounded-2xl border border-amber-200/70">
                  <div className="text-xs font-mono text-amber-800/80">Hostels</div>
                  <div className="text-lg font-extrabold text-amber-900 mt-1">4 Active</div>
                </div>
                <div className="p-4 bg-sky-50/70 rounded-2xl border border-sky-200/70">
                  <div className="text-xs font-mono text-sky-800/80">Academic</div>
                  <div className="text-lg font-extrabold text-sky-900 mt-1">1 Active</div>
                </div>
                <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-200/70">
                  <div className="text-xs font-mono text-emerald-800/80">Sports Complex</div>
                  <div className="text-lg font-extrabold text-emerald-700 mt-1">0 Clean</div>
                </div>
              </div>
              <Link
                href="/staff/campus-pulse"
                className="flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl bg-slate-100 hover:bg-emerald-50 text-xs sm:text-sm font-mono font-bold text-slate-800 hover:text-emerald-800 transition-colors"
              >
                <span>Open 2D Campus Spatial Heatmap</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CALL TO ACTION SECTION */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-slate-900 via-emerald-950 to-teal-900 text-white text-center space-y-5 shadow-2xl shadow-emerald-950/25">
          <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center mx-auto text-emerald-300 backdrop-blur-sm">
            <Building2 className="w-6 h-6" />
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight max-w-xl mx-auto">
            Experience a modern campus operational layer.
          </h2>
          <p className="text-sm sm:text-base text-emerald-100/80 max-w-lg mx-auto leading-relaxed">
            Report an issue as a student, review automated duplicates as a staff member, or inspect verified Proof-of-Fix resolutions.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/student/report"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-emerald-50 text-slate-900 font-bold text-sm transition-all shadow-md"
            >
              <span>Submit Student Complaint</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/staff"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition-all border border-white/20 backdrop-blur-sm"
            >
              <span>Staff Operations Command</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Face Recognition Modal on Front Page */}
      <FaceRecognitionModal
        isOpen={isFaceModalOpen}
        onClose={() => setIsFaceModalOpen(false)}
        onVerified={(data) => {
          setIsFaceModalOpen(false);
          alert(`Biometric Verified: Student ${data.name} (ID: ${data.studentId}) verified with 99.4% confidence!`);
        }}
      />
    </div>
  );
}
