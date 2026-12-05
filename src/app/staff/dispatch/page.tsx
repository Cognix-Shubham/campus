'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getTickets, assignStaffToTicket } from '@/lib/data/store';
import { Ticket } from '@/lib/types';
import { DEMO_STAFF, CATEGORY_LABELS, CATEGORY_COLORS, PRIORITY_LABELS, PRIORITY_COLORS } from '@/lib/constants';
import {
  UserCheck2,
  Sparkles,
  Building2,
  CheckCircle2,
  Clock,
  ArrowRight,
  MapPin,
  Wrench,
  Award,
  X,
  ArrowUpRight,
} from 'lucide-react';

export default function SmartDispatchPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [dispatchNotice, setDispatchNotice] = useState<{
    staffName: string;
    ticketNumber: string;
    ticketId: string;
  } | null>(null);

  const loadData = () => {
    const all = getTickets();
    const unassigned = all.filter((t) => !t.assignedStaffId && t.status !== 'closed' && t.status !== 'resolved');
    setTickets(unassigned);
    if (unassigned.length > 0 && (!selectedTicketId || !unassigned.some((t) => t.id === selectedTicketId))) {
      setSelectedTicketId(unassigned[0].id);
    }
  };

  useEffect(() => {
    loadData();
    window.addEventListener('campusconnect_state_change', loadData);
    return () => window.removeEventListener('campusconnect_state_change', loadData);
  }, []);

  const activeTicket = tickets.find((t) => t.id === selectedTicketId) || tickets[0];

  // Rank staff for active ticket
  const rankCandidates = (ticket?: Ticket) => {
    if (!ticket) return [];

    return DEMO_STAFF.map((staff) => {
      let score = 50;
      const reasons: string[] = [];

      // Skill match
      if (staff.skills.includes(ticket.category)) {
        score += 30;
        reasons.push(`Certified for ${CATEGORY_LABELS[ticket.category]}`);
      } else {
        score -= 20;
      }

      // Department match
      if (staff.department === ticket.department) {
        score += 15;
        reasons.push(`Member of ${staff.department}`);
      }

      // Location proximity
      if (staff.assignedBuilding === ticket.building) {
        score += 20;
        reasons.push(`Stationed at ${ticket.building}`);
      }

      // Workload penalty
      if (staff.activeWorkload === 0) {
        score += 15;
        reasons.push('Zero active tasks; immediately available');
      } else if (staff.activeWorkload <= 2) {
        score += 5;
        reasons.push(`Light queue (${staff.activeWorkload} active tasks)`);
      } else {
        score -= 10;
        reasons.push(`Heavy queue (${staff.activeWorkload} active tasks)`);
      }

      return {
        staff,
        score: Math.min(Math.max(score, 10), 99),
        reasons,
      };
    }).sort((a, b) => b.score - a.score);
  };

  const candidates = rankCandidates(activeTicket);
  const availableStaffCount = DEMO_STAFF.filter((s) => s.isAvailable).length;

  const handleDispatch = (staffId: string, staffName: string) => {
    if (!activeTicket) return;
    const dispatchedTicketNumber = activeTicket.ticketNumber;
    const dispatchedTicketId = activeTicket.id;
    assignStaffToTicket(dispatchedTicketId, staffId, staffName, 'Smart Dispatch Engine');
    setDispatchNotice({
      staffName,
      ticketNumber: dispatchedTicketNumber,
      ticketId: dispatchedTicketId,
    });
    setSelectedTicketId(null);
    loadData();
  };

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

  return (
    <div className="space-y-8">
      {/* 1. HEADER & LIVE STATS */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200/80">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 font-mono text-[11px] font-semibold tracking-wider text-emerald-800 uppercase">
            <UserCheck2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Algorithmic Operations Dispatch</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Smart Dispatch Engine
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
            Ranks field specialists in real time by trade certification, building proximity, and active SLA queue depth.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 shrink-0">
          <div className="px-4 py-2.5 rounded-2xl paper-surface text-center">
            <div className="text-lg font-extrabold text-amber-600 tabular-nums">{tickets.length}</div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Unassigned</div>
          </div>
          <div className="px-4 py-2.5 rounded-2xl paper-surface text-center">
            <div className="text-lg font-extrabold text-emerald-700 tabular-nums">{availableStaffCount}</div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Ready Techs</div>
          </div>
        </div>
      </div>

      {/* Dispatch Confirmation Banner */}
      {dispatchNotice && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>
              Dispatched <strong>{dispatchNotice.staffName}</strong> to{' '}
              <strong className="font-mono">{dispatchNotice.ticketNumber}</strong>.
            </span>
          </div>
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <Link
              href={`/staff/tickets/${dispatchNotice.ticketId}`}
              className="text-xs font-mono font-bold text-emerald-800 hover:underline inline-flex items-center gap-1"
            >
              <span>View Ticket</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setDispatchNotice(null)}
              aria-label="Dismiss notification"
              className="p-1 rounded-lg text-emerald-700 hover:bg-emerald-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {tickets.length === 0 ? (
        <div className="p-12 rounded-3xl paper-surface text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto text-emerald-600">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">Zero Unassigned Incidents</h3>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            All active campus maintenance reports have been matched to qualified technicians.
          </p>
          <div className="pt-2">
            <Link href="/staff/tickets" className="btn-secondary text-xs">
              <span>Review Operational Ledger</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Unassigned Tickets Queue */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                <span>Awaiting Dispatch ({tickets.length})</span>
              </h2>
              <span className="text-[11px] font-mono text-slate-400">Select to match</span>
            </div>

            <div className="space-y-2.5">
              {tickets.map((t) => {
                const isSelected = t.id === activeTicket?.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTicketId(t.id)}
                    className={`w-full text-left p-4 rounded-2xl border cursor-pointer transition-all space-y-2 ${
                      isSelected
                        ? 'bg-gradient-to-r from-emerald-50/80 via-white to-white border-emerald-500 ring-2 ring-emerald-500/15 shadow-md'
                        : 'paper-surface hover:border-slate-300 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-emerald-700">
                        {t.ticketNumber}
                      </span>
                      <span
                        className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full border ${
                          PRIORITY_COLORS[t.priority]?.bg || 'bg-slate-100'
                        } ${PRIORITY_COLORS[t.priority]?.text || 'text-slate-800'}`}
                      >
                        {PRIORITY_LABELS[t.priority] || t.priority}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 line-clamp-2 leading-snug">
                      {t.title}
                    </h4>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] font-mono text-slate-500">
                      <span className="flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" />
                        {t.building.split('(')[0].trim()}
                      </span>
                      <span
                        className={`text-[10px] font-sans font-semibold px-2 py-0.5 rounded-full ${
                          CATEGORY_COLORS[t.category]?.bg || 'bg-slate-100'
                        } ${CATEGORY_COLORS[t.category]?.text || 'text-slate-700'}`}
                      >
                        {CATEGORY_LABELS[t.category]}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Ranked Candidate Recommendations */}
          <div className="lg:col-span-7 space-y-4">
            {/* Dark Telemetry Banner */}
            <div className="p-5 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950 text-white shadow-lg space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs uppercase font-bold text-emerald-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  <span>Dispatch Telemetry • {activeTicket?.ticketNumber}</span>
                </span>
                <Link
                  href={`/staff/tickets/${activeTicket?.id}`}
                  className="text-[11px] font-mono text-slate-300 hover:text-white inline-flex items-center gap-1"
                >
                  <span>Inspect Incident</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <p className="text-sm font-semibold text-white leading-snug">
                {activeTicket?.title}
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-mono">
                <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-slate-200 inline-flex items-center gap-1">
                  <Clock className="w-3 h-3 text-amber-300" />
                  SLA: {activeTicket?.slaTargetHours}h
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-slate-200 inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-emerald-300" />
                  {activeTicket?.building}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-slate-200 inline-flex items-center gap-1">
                  <Wrench className="w-3 h-3 text-sky-300" />
                  {CATEGORY_LABELS[activeTicket?.category || 'plumbing']}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
                Ranked Specialist Candidates ({candidates.length})
              </h2>
              <span className="text-[11px] font-mono text-slate-400">Sorted by suitability score</span>
            </div>

            <div className="space-y-3.5">
              {candidates.map((cand, index) => {
                const isTopPick = index === 0;

                return (
                  <div
                    key={cand.staff.id}
                    className={`p-5 sm:p-6 rounded-3xl transition-all space-y-4 ${
                      isTopPick
                        ? 'bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/40 border-2 border-emerald-500/80 shadow-md shadow-emerald-900/5'
                        : 'paper-surface hover:shadow-md'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80">
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`w-11 h-11 rounded-2xl flex items-center justify-center font-mono text-sm font-bold shrink-0 shadow-xs ${
                            isTopPick
                              ? 'bg-gradient-to-br from-emerald-600 to-teal-700 text-white'
                              : 'bg-slate-100 text-slate-700 border border-slate-200'
                          }`}
                        >
                          {getInitials(cand.staff.name)}
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm sm:text-base font-bold text-slate-900">
                              {cand.staff.name}
                            </h3>
                            {isTopPick && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-700 text-white shadow-2xs">
                                <Award className="w-3 h-3" />
                                BEST MATCH #1
                              </span>
                            )}
                            <span
                              className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border ${
                                cand.staff.activeWorkload === 0
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : cand.staff.activeWorkload <= 2
                                  ? 'bg-sky-50 text-sky-700 border-sky-200'
                                  : 'bg-amber-50 text-amber-700 border-amber-200'
                              }`}
                            >
                              {cand.staff.activeWorkload} active jobs
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {cand.staff.department} • {cand.staff.assignedBuilding || 'Floating Campus Unit'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4">
                        <div className="text-left sm:text-right space-y-1">
                          <div className="flex items-baseline gap-1.5 sm:justify-end">
                            <span
                              className={`text-xl font-extrabold tabular-nums ${
                                isTopPick ? 'text-emerald-700' : 'text-slate-900'
                              }`}
                            >
                              {cand.score}%
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono uppercase">Match</span>
                          </div>
                          <div className="w-24 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                isTopPick
                                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                                  : 'bg-slate-400'
                              }`}
                              style={{ width: `${cand.score}%` }}
                            />
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDispatch(cand.staff.id, cand.staff.name)}
                          className={isTopPick ? 'btn-primary text-xs' : 'btn-secondary text-xs'}
                        >
                          <span>Dispatch</span>
                          <ArrowRight className="w-3.5 h-3.5 btn-arrow" />
                        </button>
                      </div>
                    </div>

                    {/* Rationale Bullet Points */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold block">
                        Algorithmic Rationale
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {cand.reasons.map((r, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-lg bg-slate-100/90 border border-slate-200/70 text-slate-700"
                          >
                            <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                            <span>{r}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
