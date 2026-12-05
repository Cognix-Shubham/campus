'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getDuplicates, resolveDuplicateReview, getTicketById } from '@/lib/data/store';
import { DuplicateCandidate } from '@/lib/types';
import { CATEGORY_LABELS, CATEGORY_COLORS } from '@/lib/constants';
import {
  CopyCheck,
  CheckCircle2,
  XCircle,
  Building2,
  Clock,
  Link2,
  Sparkles,
  ArrowLeftRight,
  User,
  ArrowUpRight,
  GitMerge,
  ShieldAlert,
} from 'lucide-react';

export default function DuplicateReviewPage() {
  const [duplicates, setDuplicates] = useState<DuplicateCandidate[]>([]);

  const loadData = () => {
    setDuplicates(getDuplicates());
  };

  useEffect(() => {
    loadData();
    window.addEventListener('campusconnect_state_change', loadData);
    return () => window.removeEventListener('campusconnect_state_change', loadData);
  }, []);

  const handleDecision = (id: string, decision: 'confirmed_duplicate' | 'marked_separate') => {
    resolveDuplicateReview(id, decision, 'Staff Triage Lead');
    loadData();
  };

  const pendingDuplicates = duplicates.filter((d) => d.status === 'pending');
  const resolvedDuplicates = duplicates.filter((d) => d.status !== 'pending');
  const confirmedCount = duplicates.filter((d) => d.status === 'confirmed_duplicate').length;
  const separateCount = duplicates.filter((d) => d.status === 'marked_separate').length;

  return (
    <div className="space-y-8">
      {/* 1. HEADER & LIVE STATS */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200/80">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 font-mono text-[11px] font-semibold tracking-wider text-amber-800 uppercase">
            <CopyCheck className="w-3.5 h-3.5 text-amber-600" />
            <span>Spatial &amp; Semantic Incident Deduplication</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Duplicate Review Queue
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
            AI clustering flags simultaneous student reports for the same physical fixture failure. Confirm matches to unify technician dispatch and keep all reporters synced.
          </p>
        </div>

        {/* Summary Stat Pills */}
        <div className="grid grid-cols-3 gap-2.5 shrink-0">
          <div className="px-4 py-2.5 rounded-2xl paper-surface text-center">
            <div className="text-lg font-extrabold text-amber-600 tabular-nums">{pendingDuplicates.length}</div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Pending</div>
          </div>
          <div className="px-4 py-2.5 rounded-2xl paper-surface text-center">
            <div className="text-lg font-extrabold text-emerald-700 tabular-nums">{confirmedCount}</div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Linked</div>
          </div>
          <div className="px-4 py-2.5 rounded-2xl paper-surface text-center">
            <div className="text-lg font-extrabold text-slate-700 tabular-nums">{separateCount}</div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Separate</div>
          </div>
        </div>
      </div>

      {/* 2. PENDING TRIAGE CANDIDATES */}
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <span>Pending Evaluation ({pendingDuplicates.length})</span>
          </h2>
          {pendingDuplicates.length > 0 && (
            <span className="text-[11px] font-mono text-slate-400">
              Sorted by spatial &amp; semantic confidence
            </span>
          )}
        </div>

        {pendingDuplicates.length === 0 ? (
          <div className="p-12 rounded-3xl paper-surface text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto text-emerald-600">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Queue Clear — No Duplicate Candidates</h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              All incoming campus maintenance reports represent independent incidents right now.
            </p>
          </div>
        ) : (
          pendingDuplicates.map((item) => {
            const sourceTicket = getTicketById(item.sourceTicketId);
            const candidateTicket = item.candidateTicket;
            const isVeryHighMatch = item.similarityScore >= 85;

            return (
              <div
                key={item.id}
                className="paper-surface rounded-3xl overflow-hidden transition-all hover:shadow-lg"
              >
                {/* Top Match Confidence Bar */}
                <div className="px-6 py-4 bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`px-3 py-1.5 rounded-xl font-mono text-xs font-bold flex items-center gap-1.5 ${
                        isVeryHighMatch
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{item.similarityScore}% Match Confidence</span>
                    </div>

                    {/* Visual Confidence Meter */}
                    <div className="hidden md:flex items-center gap-2">
                      <div className="w-28 h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            isVeryHighMatch
                              ? 'bg-gradient-to-r from-emerald-400 to-teal-400'
                              : 'bg-gradient-to-r from-amber-400 to-orange-400'
                          }`}
                          style={{ width: `${Math.min(100, Math.max(0, item.similarityScore))}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-mono text-slate-300">
                        {isVeryHighMatch ? 'High Correlation' : 'Moderate Overlap'}
                      </span>
                    </div>
                  </div>

                  {/* Match Signal Chips */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {item.matchSignals.map((sig, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-slate-200"
                      >
                        {sig}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Side-by-Side Comparison Body */}
                <div className="p-6 space-y-5">
                  <div className="relative grid grid-cols-1 lg:grid-cols-11 gap-4 items-stretch">
                    {/* Incoming Source Ticket */}
                    <div className="lg:col-span-5 p-5 rounded-2xl bg-sky-50/50 border border-sky-200/80 space-y-3 flex flex-col justify-between">
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-sky-100 text-sky-800 border border-sky-200">
                            <ShieldAlert className="w-3 h-3" />
                            Incoming Report
                          </span>
                          <span className="text-[11px] font-mono text-slate-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {sourceTicket
                              ? new Date(sourceTicket.createdAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })
                              : 'Just now'}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1">
                          {sourceTicket ? (
                            <Link
                              href={`/staff/tickets/${sourceTicket.id}`}
                              className="font-mono text-xs font-bold text-sky-800 hover:underline inline-flex items-center gap-1"
                            >
                              <span>{sourceTicket.ticketNumber}</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </Link>
                          ) : (
                            <span className="font-mono text-xs font-bold text-sky-800">New Report</span>
                          )}

                          {sourceTicket && (
                            <span
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                CATEGORY_COLORS[sourceTicket.category]?.bg || 'bg-slate-100'
                              } ${CATEGORY_COLORS[sourceTicket.category]?.text || 'text-slate-700'}`}
                            >
                              {CATEGORY_LABELS[sourceTicket.category] || sourceTicket.category}
                            </span>
                          )}
                        </div>

                        <h3 className="font-bold text-slate-900 text-sm sm:text-base leading-snug">
                          {sourceTicket?.title || 'Incoming Student Complaint'}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {sourceTicket?.originalDescription}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-sky-200/70 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-600">
                        <span className="flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-sky-700" />
                          <strong className="text-slate-900">{sourceTicket?.building}</strong>
                          <span>• Fl. {sourceTicket?.floor || 'G'}</span>
                          {sourceTicket?.room && <span>• {sourceTicket.room}</span>}
                        </span>
                        {sourceTicket?.studentName && (
                          <span className="flex items-center gap-1 text-slate-500">
                            <User className="w-3 h-3" />
                            {sourceTicket.studentName}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Center Comparison Connector */}
                    <div className="lg:col-span-1 flex items-center justify-center py-1">
                      <div className="flex lg:flex-col items-center gap-1.5 px-3 py-2 rounded-2xl bg-slate-100 border border-slate-200 text-slate-600">
                        <ArrowLeftRight className="w-4 h-4 text-emerald-700" />
                        <span className="text-[10px] font-mono font-bold text-emerald-700">
                          {item.similarityScore}%
                        </span>
                      </div>
                    </div>

                    {/* Existing Active Candidate Ticket */}
                    <div className="lg:col-span-5 p-5 rounded-2xl bg-emerald-50/50 border border-emerald-200/80 space-y-3 flex flex-col justify-between">
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                            <GitMerge className="w-3 h-3" />
                            Existing Primary Incident
                          </span>
                          <span className="text-[11px] font-mono text-slate-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(candidateTicket.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <Link
                            href={`/staff/tickets/${candidateTicket.id}`}
                            className="font-mono text-xs font-bold text-emerald-800 hover:underline inline-flex items-center gap-1"
                          >
                            <span>{candidateTicket.ticketNumber}</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </Link>

                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded-full bg-white border border-emerald-200 text-emerald-800">
                              {candidateTicket.status.replace('_', ' ')}
                            </span>
                            <span
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                CATEGORY_COLORS[candidateTicket.category]?.bg || 'bg-slate-100'
                              } ${CATEGORY_COLORS[candidateTicket.category]?.text || 'text-slate-700'}`}
                            >
                              {CATEGORY_LABELS[candidateTicket.category] || candidateTicket.category}
                            </span>
                          </div>
                        </div>

                        <h3 className="font-bold text-slate-900 text-sm sm:text-base leading-snug">
                          {candidateTicket.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {candidateTicket.originalDescription}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-emerald-200/70 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-600">
                        <span className="flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-emerald-700" />
                          <strong className="text-slate-900">{candidateTicket.building}</strong>
                          <span>• Fl. {candidateTicket.floor || 'G'}</span>
                          {candidateTicket.room && <span>• {candidateTicket.room}</span>}
                        </span>
                        <span className="text-slate-500">
                          Tech:{' '}
                          <strong className="text-slate-800">
                            {candidateTicket.assignedStaffName || 'Unassigned'}
                          </strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Footer */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-200/80">
                    <p className="text-xs text-slate-500">
                      Linking merges duplicate reports under one technician dispatch while keeping both students notified.
                    </p>
                    <div className="flex flex-wrap items-center justify-end gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleDecision(item.id, 'marked_separate')}
                        className="btn-secondary text-xs"
                      >
                        <XCircle className="w-3.5 h-3.5 text-slate-500" />
                        <span>Mark as Separate Issue</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDecision(item.id, 'confirmed_duplicate')}
                        className="btn-primary text-xs"
                      >
                        <Link2 className="w-3.5 h-3.5" />
                        <span>Confirm Duplicate &amp; Link</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 3. RESOLVED HISTORY */}
      {resolvedDuplicates.length > 0 && (
        <div className="space-y-3 pt-2">
          <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
            Triage History ({resolvedDuplicates.length})
          </h2>
          <div className="paper-surface rounded-2xl overflow-hidden divide-y divide-slate-100">
            {resolvedDuplicates.map((item) => {
              const sourceTicket = getTicketById(item.sourceTicketId);
              const isConfirmed = item.status === 'confirmed_duplicate';

              return (
                <div
                  key={item.id}
                  className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/80 transition-colors text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-slate-900">
                        {sourceTicket?.ticketNumber || item.sourceTicketId} ↔ {item.candidateTicket.ticketNumber}
                      </span>
                      <span
                        className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full uppercase border ${
                          isConfirmed
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {item.status.replace('_', ' ')}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {item.similarityScore}% match
                      </span>
                    </div>
                    {item.reviewNotes && (
                      <p className="text-slate-500 text-[11px]">{item.reviewNotes}</p>
                    )}
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 shrink-0">
                    {item.reviewedAt ? new Date(item.reviewedAt).toLocaleDateString() : ''}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
