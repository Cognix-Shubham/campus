'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  FileText,
  Sparkles,
  CopyCheck,
  UserCheck2,
  Wrench,
  ShieldCheck,
  Radar,
  ArrowRight,
  Workflow,
  ArrowUpRight,
  CheckCircle2,
} from 'lucide-react';

interface WorkflowStage {
  num: string;
  stage: string;
  actor: string;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  meta: string;
  gradient: string;
  badgeStyle: string;
  href: string;
  ctaLabel: string;
}

const STAGES: WorkflowStage[] = [
  {
    num: '01',
    stage: 'Intake Protocol',
    actor: 'Student Action',
    title: 'Conversational Reporting with Zero Drop-Down Friction',
    desc: 'Students report defects by speaking or typing naturally in English, Hindi, or Hinglish, with optional photographic proof. Tedious facility codes and complicated form drop-downs are completely bypassed.',
    icon: FileText,
    meta: 'Web Speech API + Profanity Guard',
    gradient: 'from-emerald-500 to-teal-600',
    badgeStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    href: '/student/report',
    ctaLabel: 'Open Intake Wizard',
  },
  {
    num: '02',
    stage: 'Multimodal Synthesis',
    actor: 'Gemini AI Intelligence',
    title: 'Multimodal Defect Classification & Department Routing',
    desc: 'Gemini evaluates the report, extracts the technical category (Plumbing, Electricity, Sanitation, IT), maps the responsible engineering department, assesses hazard priority, and formulates targeted clarification questions when vital clues are missing.',
    icon: Sparkles,
    meta: '4 Technical Domains + SLA Calculation',
    gradient: 'from-sky-500 to-indigo-600',
    badgeStyle: 'bg-sky-50 text-sky-700 border-sky-200',
    href: '/student/report',
    ctaLabel: 'Test Gemini Reasoning',
  },
  {
    num: '03',
    stage: 'Triage & Deduplication',
    actor: 'Automated Operations Filter',
    title: 'Real-Time Spatial Deduplication Queue',
    desc: 'Spatial and textual matching cross-checks the new ticket against existing complaints in the same campus facility and floor. High-similarity incidents are flagged for supervisor triage to link reports into one incident and avoid duplicate contractor dispatch.',
    icon: CopyCheck,
    meta: 'Prevents Duplicate Dispatch',
    gradient: 'from-amber-500 to-orange-600',
    badgeStyle: 'bg-amber-50 text-amber-700 border-amber-200',
    href: '/staff/duplicates',
    ctaLabel: 'Inspect Duplicate Queue',
  },
  {
    num: '04',
    stage: 'Smart Dispatch',
    actor: 'Algorithmic Optimization',
    title: 'Workload & Proximity-Aware Technician Matching',
    desc: 'The intelligent dispatch recommendation engine evaluates certified trade skills, department affiliation, building proximity, and active ticket workloads to propose the most suitable technician with transparent, auditable rationale.',
    icon: UserCheck2,
    meta: 'Balanced Queue Assignment',
    gradient: 'from-violet-500 to-purple-600',
    badgeStyle: 'bg-violet-50 text-violet-700 border-violet-200',
    href: '/staff/dispatch',
    ctaLabel: 'Open Smart Dispatch',
  },
  {
    num: '05',
    stage: 'Field Execution',
    actor: 'Contractor Work',
    title: 'On-Site Repair & Operational State Transition',
    desc: 'Assigned technicians receive building coordinates and floor landmarks, transition the ticket to In Progress, perform physical remediation, and log replacement part details.',
    icon: Wrench,
    meta: 'Append-Only Event Ledger',
    gradient: 'from-cyan-600 to-teal-700',
    badgeStyle: 'bg-cyan-50 text-cyan-800 border-cyan-200',
    href: '/staff/tickets',
    ctaLabel: 'View Active Tickets',
  },
  {
    num: '06',
    stage: 'Proof-of-Fix',
    actor: 'Dual-Key Verification',
    title: 'Photographic AI Evidence & Mandatory Student Sign-Off',
    desc: 'Premature closures are stopped. Technicians must upload post-repair photos so Gemini can compare pre-repair defect imagery against post-repair fixtures. Once verified, the student confirms resolution with a 5-star rating or reopens with escalated priority.',
    icon: ShieldCheck,
    meta: 'Stops False Closures',
    gradient: 'from-emerald-600 to-green-600',
    badgeStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    href: '/student',
    ctaLabel: 'Check Student Sign-Off',
  },
  {
    num: '07',
    stage: 'Preventive Intelligence',
    actor: 'Recurrence Radar',
    title: 'Systemic Degradation Detection & Preventive Audits',
    desc: 'Historical clustering algorithms detect chronic hardware failures across campus zones (such as repeated pipe pressure surges or overloaded power circuits), alerting leadership and enabling preventive maintenance audits before catastrophic failure.',
    icon: Radar,
    meta: 'Proactive Maintenance Audits',
    gradient: 'from-rose-500 to-pink-600',
    badgeStyle: 'bg-rose-50 text-rose-700 border-rose-200',
    href: '/staff/recurrence',
    ctaLabel: 'Open Recurrence Radar',
  },
];

export default function HowItWorksPage() {
  const [activeStage, setActiveStage] = useState<string>('01');

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-14">
      {/* 1. HERO HEADER */}
      <div className="space-y-6 pb-8 border-b border-slate-200/80">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-wider text-emerald-800 uppercase px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 shadow-2xs">
            <Workflow className="w-4 h-4 text-emerald-600" />
            <span>Operational Lifecycle Protocol • 7-Stage Pipeline</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.08]">
            How{' '}
            <span className="bg-gradient-to-r from-emerald-700 via-teal-600 to-cyan-600 bg-clip-text text-transparent">
              CampusConnect
            </span>{' '}
            works.
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
            A 7-stage closed-loop operational pipeline ensuring every reported campus defect leads to verified physical resolution.
          </p>
        </div>

        {/* Interactive Stage Quick-Jump Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 pt-2">
          {STAGES.map((s) => {
            const isSelected = activeStage === s.num;
            return (
              <a
                key={s.num}
                href={`#stage-${s.num}`}
                onClick={() => setActiveStage(s.num)}
                className={`p-3 rounded-2xl border transition-all text-left space-y-1 ${
                  isSelected
                    ? 'bg-gradient-to-br from-emerald-50 to-white border-emerald-500 ring-2 ring-emerald-500/15 shadow-sm'
                    : 'bg-white/85 border-slate-200/80 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`font-mono text-[11px] font-bold ${isSelected ? 'text-emerald-700' : 'text-slate-400'}`}>
                    {s.num}
                  </span>
                  {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                </div>
                <div className="text-xs font-bold text-slate-900 truncate">{s.stage}</div>
              </a>
            );
          })}
        </div>
      </div>

      {/* 2. GRADIENT TIMELINE LIFECYCLE */}
      <div className="relative pl-7 sm:pl-12 space-y-7 before:absolute before:left-3.5 sm:before:left-5.5 before:top-4 before:bottom-4 before:w-0.5 before:bg-gradient-to-b before:from-emerald-400 before:via-sky-400 before:to-rose-400 before:rounded-full">
        {STAGES.map((s) => {
          const Icon = s.icon;
          const isHighlighted = activeStage === s.num;

          return (
            <div
              key={s.num}
              id={`stage-${s.num}`}
              onMouseEnter={() => setActiveStage(s.num)}
              className="relative group scroll-mt-24"
            >
              {/* Glowing Numbered Marker */}
              <div
                className={`absolute -left-[28px] sm:-left-[42px] top-6 w-8 h-8 rounded-full bg-gradient-to-br ${s.gradient} text-white flex items-center justify-center font-mono text-xs font-bold shadow-md ring-4 ring-white transition-transform group-hover:scale-110`}
              >
                {s.num}
              </div>

              {/* Elevated Stage Card */}
              <div
                className={`paper-surface rounded-3xl p-6 sm:p-8 transition-all duration-200 space-y-4 ${
                  isHighlighted
                    ? 'border-emerald-300 shadow-lg -translate-y-0.5'
                    : 'hover:shadow-lg hover:-translate-y-0.5'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-slate-200/80">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-emerald-700 uppercase tracking-wider">
                      Stage {s.num}: {s.stage}
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="text-xs font-mono font-medium text-slate-500">{s.actor}</span>
                  </div>
                  <span className={`text-[11px] font-mono px-3 py-1 rounded-full border font-semibold ${s.badgeStyle}`}>
                    {s.meta}
                  </span>
                </div>

                <div className="flex items-start gap-4">
                  <div
                    className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${s.gradient} flex items-center justify-center text-white shrink-0 shadow-sm group-hover:scale-105 transition-transform`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-2 flex-1">
                    <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight leading-snug">
                      {s.title}
                    </h2>
                    <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                      {s.desc}
                    </p>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end">
                  <Link
                    href={s.href}
                    className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-emerald-700 hover:text-emerald-800 hover:underline"
                  >
                    <span>{s.ctaLabel}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. MODERN CTA BANNER */}
      <div className="relative overflow-hidden p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-slate-900 via-emerald-950 to-teal-900 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-2xl shadow-emerald-950/25">
        <div className="space-y-2 max-w-xl">
          <span className="inline-block font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            End-to-End Pipeline
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Test the live incident pipeline.
          </h2>
          <p className="text-sm sm:text-base text-emerald-100/80 leading-relaxed">
            Report an issue as a student, witness Gemini multimodal reasoning, and track verification on the immutable audit trail.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <Link
            href="/student/report"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-emerald-50 text-slate-900 font-bold text-sm transition-all shadow-md"
          >
            <span>Start Student Report Flow</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/staff"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition-all border border-white/20 backdrop-blur-sm"
          >
            <span>Open Staff Console</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
