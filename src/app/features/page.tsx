'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  CopyCheck,
  BrainCircuit,
  MapPin,
  ShieldCheck,
  UserCheck2,
  Radar,
  Lock,
  ArrowRight,
  Layers,
  ArrowUpRight,
  CheckCircle2,
} from 'lucide-react';

type FeatureGroup = 'all' | 'ai' | 'ops' | 'trust';

interface FeatureItem {
  num: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  tag: string;
  group: Exclude<FeatureGroup, 'all'>;
  gradient: string;
  badgeStyle: string;
  highlights: string[];
  href: string;
  ctaLabel: string;
  desc: string;
}

const FEATURE_LIST: FeatureItem[] = [
  {
    num: '01',
    title: 'Gemini-Powered Complaint Understanding',
    icon: Sparkles,
    tag: 'Multimodal Reasoning',
    group: 'ai',
    gradient: 'from-emerald-500 to-teal-600',
    badgeStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    highlights: ['EN / HI Voice & Text', 'Photo Vision', 'Profanity Guard'],
    href: '/student/report',
    ctaLabel: 'Try Voice & AI Intake',
    desc: 'Multimodal extraction accepting natural language in English, Hindi, voice dictation, or photographic proof. Gemini classifies issues into technical categories, assigns departments, evaluates hazard priority, and asks targeted follow-up questions.',
  },
  {
    num: '02',
    title: 'Real-Time Duplicate Detection Queue',
    icon: CopyCheck,
    tag: 'Spatial Deduplication',
    group: 'ops',
    gradient: 'from-amber-500 to-orange-600',
    badgeStyle: 'bg-amber-50 text-amber-700 border-amber-200',
    highlights: ['Floor-Level Clustering', '94.2% Suppression', 'Subscriber Sync'],
    href: '/staff/duplicates',
    ctaLabel: 'Open Duplicate Triage',
    desc: 'Spatial and semantic clustering cross-references incoming complaints against active tickets within the same facility and floor. High-similarity reports are grouped into one primary incident so technicians are never double-dispatched.',
  },
  {
    num: '03',
    title: 'Campus Brain Operational Intelligence',
    icon: BrainCircuit,
    tag: 'Grounded Query Engine',
    group: 'ai',
    gradient: 'from-slate-800 to-emerald-800',
    badgeStyle: 'bg-slate-100 text-slate-800 border-slate-200',
    highlights: ['Natural Language SQL', 'SLA Telemetry', 'Live Citations'],
    href: '/staff/campus-brain',
    ctaLabel: 'Ask Campus Brain',
    desc: 'Natural language operations console that translates administrative questions into deterministic queries against live database state. Calculates real-time SLA metrics, flags bottlenecked buildings, and synthesizes cited briefings.',
  },
  {
    num: '04',
    title: 'Campus Pulse Spatial Heatmap',
    icon: MapPin,
    tag: 'Geospatial Grid',
    group: 'ops',
    gradient: 'from-sky-500 to-indigo-600',
    badgeStyle: 'bg-sky-50 text-sky-700 border-sky-200',
    highlights: ['3D WebGL Twin', '2D Vector Heatmap', 'Building Drawer'],
    href: '/staff/campus-pulse',
    ctaLabel: 'View Spatial Heatmap',
    desc: 'Interactive 2D vector map and 3D procedural Living Campus digital twin displaying live incident density, department filters, and facility inspection drawers across every registered building.',
  },
  {
    num: '05',
    title: 'Proof-of-Fix Evidence Verification',
    icon: ShieldCheck,
    tag: 'Visual Verification',
    group: 'trust',
    gradient: 'from-emerald-600 to-green-600',
    badgeStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    highlights: ['Pre/Post Comparison', 'Student Sign-Off', '5-Star Rating'],
    href: '/staff/tickets',
    ctaLabel: 'Inspect Verification Queue',
    desc: 'Eliminates premature ticket closures. Field technicians must upload post-repair visual proof so Gemini can compare pre- and post-repair evidence before triggering mandatory student confirmation.',
  },
  {
    num: '06',
    title: 'Smart Dispatch Balancing',
    icon: UserCheck2,
    tag: 'Workload Optimization',
    group: 'ops',
    gradient: 'from-violet-500 to-purple-600',
    badgeStyle: 'bg-violet-50 text-violet-700 border-violet-200',
    highlights: ['Trade Matching', 'Proximity Scoring', 'Queue Balancing'],
    href: '/staff/dispatch',
    ctaLabel: 'Open Smart Dispatch',
    desc: 'Transparent algorithmic recommendation engine evaluating trade certification, department affiliation, building proximity, and active workload to rank the best-suited technician for every incident.',
  },
  {
    num: '07',
    title: 'Recurrence Radar',
    icon: Radar,
    tag: 'Systemic Prevention',
    group: 'ai',
    gradient: 'from-rose-500 to-pink-600',
    badgeStyle: 'bg-rose-50 text-rose-700 border-rose-200',
    highlights: ['Chronic Pattern Scan', 'Root Cause Flags', 'Preventive Audits'],
    href: '/staff/recurrence',
    ctaLabel: 'Open Recurrence Radar',
    desc: 'Historical clustering algorithms detect recurring maintenance patterns across campus zones, revealing structural hardware degradation and enabling one-click scheduling of preventive engineering audits.',
  },
  {
    num: '08',
    title: 'Immutable Trust Ledger',
    icon: Lock,
    tag: 'Cryptographic Audit Trail',
    group: 'trust',
    gradient: 'from-cyan-600 to-teal-700',
    badgeStyle: 'bg-cyan-50 text-cyan-800 border-cyan-200',
    highlights: ['Append-Only Events', 'Biometric Stamp', 'Full Accountability'],
    href: '/student/tickets',
    ctaLabel: 'Inspect Audit Timeline',
    desc: 'Every intake, triage decision, technician assignment, status transition, and student rating is recorded in an append-only event history, guaranteeing full operational accountability.',
  },
];

export default function FeaturesPage() {
  const [selectedGroup, setSelectedGroup] = useState<FeatureGroup>('all');

  const filteredFeatures =
    selectedGroup === 'all'
      ? FEATURE_LIST
      : FEATURE_LIST.filter((f) => f.group === selectedGroup);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-14">
      {/* 1. HERO HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-8 border-b border-slate-200/80">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-wider text-emerald-800 uppercase px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 shadow-2xs">
            <Layers className="w-4 h-4 text-emerald-600" />
            <span>Core Operational Architecture • 8 Modules</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.08]">
            Eight layers of{' '}
            <span className="bg-gradient-to-r from-emerald-700 via-teal-600 to-cyan-600 bg-clip-text text-transparent">
              campus operational intelligence.
            </span>
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
            Engineered from the ground up to eliminate lost tickets, stop premature closures, and convert unstructured student complaints into verified physical resolutions.
          </p>
        </div>

        {/* Interactive Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-white/90 p-1.5 rounded-2xl border border-slate-200 shadow-xs self-start lg:self-end">
          {[
            { id: 'all', label: 'All Modules (8)' },
            { id: 'ai', label: 'AI & Intelligence' },
            { id: 'ops', label: 'Spatial & Dispatch' },
            { id: 'trust', label: 'Verification & Trust' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedGroup(tab.id as FeatureGroup)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                selectedGroup === tab.id
                  ? 'bg-gradient-to-r from-emerald-700 to-teal-700 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2. INTERACTIVE BENTO FEATURE CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredFeatures.map((f) => {
          const Icon = f.icon;
          return (
            <div
              key={f.num}
              className="group relative paper-surface rounded-3xl p-7 sm:p-8 flex flex-col justify-between gap-6 hover:-translate-y-1 hover:shadow-xl hover:border-emerald-300/80 transition-all duration-200"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-slate-400 tracking-wider">
                    MODULE {f.num}
                  </span>
                  <span className={`font-mono text-[11px] px-3 py-1 rounded-full border font-semibold ${f.badgeStyle}`}>
                    {f.tag}
                  </span>
                </div>

                <div className="flex items-start gap-4 pt-1">
                  <div
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.gradient} flex items-center justify-center text-white shrink-0 shadow-md group-hover:scale-105 transition-transform`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 leading-snug tracking-tight pt-0.5">
                    {f.title}
                  </h2>
                </div>

                <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                  {f.desc}
                </p>

                {/* Feature Capability Chips */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {f.highlights.map((chip) => (
                    <span
                      key={chip}
                      className="inline-flex items-center gap-1.5 text-[11px] font-mono font-medium px-2.5 py-1 rounded-lg bg-slate-100/90 text-slate-700 border border-slate-200/70"
                    >
                      <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                      {chip}
                    </span>
                  ))}
                </div>
              </div>

              {/* Card Action Footer */}
              <div className="pt-4 border-t border-slate-200/80 flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400">Live Module Ready</span>
                <Link
                  href={f.href}
                  className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-emerald-700 hover:text-emerald-800 group-hover:translate-x-0.5 transition-all"
                >
                  <span>{f.ctaLabel}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. MODERN CTA BANNER */}
      <div className="relative overflow-hidden p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-slate-900 via-emerald-950 to-teal-900 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-2xl shadow-emerald-950/25">
        <div className="space-y-2 max-w-xl">
          <span className="inline-block font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            Ready to Explore
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Experience the complete incident lifecycle.
          </h2>
          <p className="text-sm sm:text-base text-emerald-100/80 leading-relaxed">
            Submit a real report as a student, inspect automated duplicate detection, and review verified Proof-of-Fix evidence in Operations Command.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <Link
            href="/student/report"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-emerald-50 text-slate-900 font-bold text-sm transition-all shadow-md"
          >
            <span>Report Campus Issue</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/staff"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition-all border border-white/20 backdrop-blur-sm"
          >
            <span>Staff Console</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
