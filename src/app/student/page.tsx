'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { getTickets } from '@/lib/data/store';
import { Ticket } from '@/lib/types';
import { CATEGORY_LABELS, CATEGORY_COLORS } from '@/lib/constants';
import { 
  Sparkles, 
  Plus, 
  Clock, 
  CheckCircle2, 
  ArrowRight, 
  Building2, 
  Info,
  Calendar,
  AlertTriangle
} from 'lucide-react';

export default function StudentHomePage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);

  const loadData = () => {
    const all = getTickets();
    const studentTickets = all.filter(t => t.studentId === user?.id || t.studentEmail === user?.email);
    setTickets(studentTickets);
  };

  useEffect(() => {
    loadData();
    window.addEventListener('campusconnect_state_change', loadData);
    return () => window.removeEventListener('campusconnect_state_change', loadData);
  }, [user]);

  const openTickets = tickets.filter(t => t.status === 'open' || t.status === 'assigned');
  const inProgressTickets = tickets.filter(t => t.status === 'in_progress');
  const resolvedTickets = tickets.filter(t => t.status === 'resolved' || t.status === 'closed');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* 1. HEADER & PRIMARY REPORT ACTION */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-200/80">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 font-mono text-[11px] font-semibold tracking-wider text-emerald-800 uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
            Student Operations Desk
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Welcome, {user?.name?.split(' ')[0] || 'Student'}
          </h1>
          <p className="text-sm text-slate-600 max-w-xl">
            Live overview of your campus maintenance dispatches. Every issue is tracked with cryptographic verification and photo proof.
          </p>
        </div>

        <div className="shrink-0 flex items-center gap-3">
          <Link href="/student/report" className="btn-primary">
            <Plus className="w-4 h-4 mr-1" />
            <span>Report Campus Issue</span>
          </Link>
        </div>
      </div>

      {/* 2. OPERATIONAL MAINTENANCE ADVISORY */}
      <div className="p-4 rounded-2xl bg-sky-50/80 border border-sky-200/80 flex items-start gap-3 text-xs text-slate-800 shadow-2xs">
        <div className="w-7 h-7 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
          <Info className="w-4 h-4" />
        </div>
        <div className="space-y-0.5 pt-0.5">
          <span className="font-mono font-bold uppercase tracking-wider text-sky-800 mr-2">Campus Notice:</span>
          <span>Basement riser pressure inspection scheduled for Tagore Hostel Block C between 14:00 and 17:00 today. Minor pressure drops expected.</span>
        </div>
      </div>

      {/* 3. KPI STAT CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl paper-surface hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-slate-500">
            <span>Awaiting Action</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-2 tabular-nums">
            {openTickets.length}
          </div>
          <p className="text-xs text-slate-500 mt-1">Queued for automated contractor dispatch</p>
        </div>

        <div className="p-5 rounded-2xl paper-surface hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-slate-500">
            <span>Active On-Site</span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-sky-700 mt-2 tabular-nums">
            {inProgressTickets.length}
          </div>
          <p className="text-xs text-slate-500 mt-1">Assigned technician currently working</p>
        </div>

        <div className="p-5 rounded-2xl paper-surface hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-slate-500">
            <span>Resolved</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-emerald-700 mt-2 tabular-nums">
            {resolvedTickets.length}
          </div>
          <p className="text-xs text-slate-500 mt-1">Verified with photographic Proof-of-Fix</p>
        </div>
      </div>

      {/* 4. TICKET LIST */}
      <div className="paper-surface rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between p-5 sm:p-6 border-b border-slate-200/80">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Active Incident Tickets
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Click any report to inspect technician progress, photos, and live lifecycle timeline.
            </p>
          </div>
          <Link
            href="/student/tickets"
            className="text-xs font-mono font-semibold text-emerald-700 hover:text-emerald-800 hover:underline flex items-center gap-1"
          >
            <span>All Records ({tickets.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {tickets.length === 0 ? (
          <div className="py-16 text-center px-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-3 text-emerald-700">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-slate-900">No active incident tickets</p>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              You currently have no pending campus maintenance reports. If you notice any infrastructure issues, click Report Campus Issue above.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {tickets.map((t) => (
              <Link
                key={t.id}
                href={`/student/tickets/${t.id}`}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/90 transition-colors group"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-emerald-700 tracking-wider">
                      {t.ticketNumber}
                    </span>
                    <span className={`text-[10px] font-mono uppercase tracking-wider font-bold px-2 py-0.5 rounded-full border ${
                      t.status === 'resolved' || t.status === 'closed'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : t.status === 'in_progress'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}>
                      {t.status.replace('_', ' ')}
                    </span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${CATEGORY_COLORS[t.category]?.bg || 'bg-slate-100'} ${CATEGORY_COLORS[t.category]?.text || 'text-slate-800'}`}>
                      {CATEGORY_LABELS[t.category] || t.category}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition-colors truncate">
                    {t.title}
                  </h3>

                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5" />
                      {t.building} {t.floor ? `(Floor ${t.floor})` : ''}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-mono">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(t.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-3">
                  {t.status === 'resolved' && (
                    <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Verify Resolution Proof
                    </span>
                  )}
                  <span className="text-xs font-semibold text-slate-500 group-hover:text-emerald-700 flex items-center gap-1">
                    Inspect <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
