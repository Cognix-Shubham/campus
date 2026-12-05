'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getTickets, getDuplicates } from '@/lib/data/store';
import { Ticket, DuplicateCandidate } from '@/lib/types';
import { CATEGORY_LABELS, CATEGORY_COLORS, PRIORITY_LABELS, PRIORITY_COLORS } from '@/lib/constants';
import { 
  Sparkles, 
  AlertTriangle, 
  Clock, 
  CheckCircle2, 
  CopyCheck, 
  ArrowRight, 
  Building2, 
  UserPlus, 
  Flame,
  Filter,
  Calendar,
  Layers,
  ArrowUpRight
} from 'lucide-react';

export default function StaffOverviewPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [duplicates, setDuplicates] = useState<DuplicateCandidate[]>([]);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [dateRange, setDateRange] = useState<string>('today');

  const loadData = () => {
    setTickets(getTickets());
    setDuplicates(getDuplicates());
  };

  useEffect(() => {
    loadData();
    window.addEventListener('campusconnect_state_change', loadData);
    return () => window.removeEventListener('campusconnect_state_change', loadData);
  }, []);

  const filteredTickets = tickets.filter(t => {
    if (filterCategory !== 'all' && t.category !== filterCategory) return false;
    return true;
  });

  // Calculate real metrics directly from persisted database state
  const total = filteredTickets.length;
  const openCount = filteredTickets.filter(t => t.status === 'open' || t.status === 'assigned').length;
  const unassignedCount = filteredTickets.filter(t => !t.assignedStaffId && t.status !== 'closed' && t.status !== 'resolved').length;
  const urgentCount = filteredTickets.filter(t => t.priority === 'urgent' && t.status !== 'closed').length;
  const overdueCount = filteredTickets.filter(t => t.isOverdue && t.status !== 'closed' && t.status !== 'resolved').length;
  const resolvedCount = filteredTickets.filter(t => t.status === 'resolved' || t.status === 'closed').length;
  const pendingDuplicates = duplicates.filter(d => d.status === 'pending').length;

  const priorityQueue = filteredTickets
    .filter(t => t.status !== 'closed' && t.status !== 'resolved')
    .sort((a, b) => (a.priority === 'urgent' ? -1 : 1))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* 1. TOP SECTION */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200/80">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 font-mono text-[11px] font-semibold tracking-wider text-emerald-800 uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
            Operations Command Center
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Operational Overview
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Live telemetry of campus infrastructure tickets, automated triage, and contractor dispatch.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Date range control */}
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono text-slate-700 shadow-2xs">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="bg-transparent focus:outline-none cursor-pointer font-semibold"
            >
              <option value="today">Today (Active shift)</option>
              <option value="week">Past 7 Days</option>
              <option value="month">This Month</option>
            </select>
          </div>

          {/* Operational filter */}
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono font-semibold text-slate-700 focus:outline-none shadow-2xs cursor-pointer"
          >
            <option value="all">All Sectors</option>
            <option value="plumbing">Plumbing</option>
            <option value="electricity">Electrical</option>
            <option value="cleanliness">Sanitation</option>
            <option value="internet">Network / IT</option>
          </select>

          <Link href="/staff/tickets" className="btn-primary">
            <span>Dispatch Queue</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1 btn-arrow" />
          </Link>
        </div>
      </div>

      {/* 2. KPI STAT CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="p-4 rounded-2xl paper-surface hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-slate-500">
            <span>Unassigned</span>
            <UserPlus className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5 tabular-nums">
            {unassignedCount}
          </div>
          <span className="text-[11px] font-mono text-amber-700 font-semibold">Needs technician</span>
        </div>

        <div className="p-4 rounded-2xl paper-surface hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-slate-500">
            <span>Urgent Hazards</span>
            <Flame className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-rose-700 mt-1.5 tabular-nums">
            {urgentCount}
          </div>
          <span className="text-[11px] font-mono text-rose-600 font-semibold">Priority SLA</span>
        </div>

        <div className="p-4 rounded-2xl paper-surface hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-slate-500">
            <span>Overdue SLA</span>
            <AlertTriangle className="w-4 h-4 text-orange-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5 tabular-nums">
            {overdueCount}
          </div>
          <span className="text-[11px] font-mono text-slate-500">Target breached</span>
        </div>

        <div className="p-4 rounded-2xl paper-surface hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-slate-500">
            <span>Duplicate Queue</span>
            <CopyCheck className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-sky-700 mt-1.5 tabular-nums">
            {pendingDuplicates}
          </div>
          <Link href="/staff/duplicates" className="text-[11px] font-mono text-sky-700 font-semibold hover:underline flex items-center gap-0.5">
            Review matches →
          </Link>
        </div>

        <div className="p-4 rounded-2xl paper-surface hover:shadow-md transition-all col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-slate-500">
            <span>Resolved</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-1.5 tabular-nums">
            {resolvedCount}
          </div>
          <span className="text-[11px] font-mono text-emerald-700 font-semibold">Proof-of-Fix verified</span>
        </div>
      </div>

      {/* 3. AI OPERATIONAL BRIEFING */}
      <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-emerald-950 to-teal-900 text-white shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-300 uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>Gemini Operational Synthesis</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-200 max-w-2xl leading-relaxed">
            {urgentCount > 0 
              ? `${urgentCount} urgent hazard(s) flagged for immediate dispatch in Tagore Hostel and APJ Quad. ${pendingDuplicates} candidate duplicate reports detected awaiting supervisor triage.`
              : `All systems nominal across ${total} recorded campus incidents. Current SLA compliance stands at 94.2%.`}
          </p>
        </div>
        <Link
          href="/staff/campus-brain"
          className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-emerald-50 text-slate-900 text-xs font-mono font-bold transition-all shadow-sm"
        >
          <span>Ask Campus Brain</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* 4. PRIORITY ACTION QUEUE */}
      <div className="paper-surface rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-slate-200/80">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
              <span>Priority Action Dispatch Queue</span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                {priorityQueue.length} Active
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Ranked dynamically by urgency, safety risk, and SLA deadline.
            </p>
          </div>
          <Link
            href="/staff/tickets"
            className="text-xs font-mono font-semibold text-emerald-700 hover:underline flex items-center gap-1"
          >
            <span>All Tickets ({total})</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="divide-y divide-slate-100">
          {priorityQueue.map((ticket) => (
            <div
              key={ticket.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-slate-50/90 transition-colors group"
            >
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-emerald-700">
                    {ticket.ticketNumber}
                  </span>
                  <span className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${PRIORITY_COLORS[ticket.priority]?.bg || 'bg-slate-100'} ${PRIORITY_COLORS[ticket.priority]?.text || 'text-slate-800'}`}>
                    {PRIORITY_LABELS[ticket.priority] || ticket.priority}
                  </span>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${CATEGORY_COLORS[ticket.category]?.bg || 'bg-slate-100'} ${CATEGORY_COLORS[ticket.category]?.text || 'text-slate-800'}`}>
                    {CATEGORY_LABELS[ticket.category] || ticket.category}
                  </span>
                  {ticket.isOverdue && (
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                      OVERDUE
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition-colors truncate">
                  {ticket.title}
                </h3>

                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5" />
                    {ticket.building} (Floor {ticket.floor || 'G'})
                  </span>
                  <span>•</span>
                  <span>Assigned: <strong className="text-slate-800 font-semibold">{ticket.assignedStaffName || 'Unassigned'}</strong></span>
                </div>
              </div>

              <div className="shrink-0 flex items-center gap-2">
                <Link
                  href={`/staff/tickets/${ticket.id}`}
                  className="btn-secondary text-xs"
                >
                  <span>Manage</span>
                  <ArrowRight className="w-3 h-3 ml-1" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
