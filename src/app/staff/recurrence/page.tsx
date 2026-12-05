'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getRecurrenceInsights } from '@/lib/data/store';
import { RecurrenceInsight } from '@/lib/types';
import { CATEGORY_LABELS, CATEGORY_COLORS } from '@/lib/constants';
import {
  Radar,
  Sparkles,
  Building2,
  CheckCircle2,
  Wrench,
  Calendar,
  AlertTriangle,
  ArrowUpRight,
  X,
  Flame,
} from 'lucide-react';

type RadarFilter = 'all' | 'high' | 'medium' | 'inspected';

export default function RecurrenceRadarPage() {
  const [insights, setInsights] = useState<RecurrenceInsight[]>([]);
  const [filter, setFilter] = useState<RadarFilter>('all');
  const [auditToast, setAuditToast] = useState<string | null>(null);

  const loadData = () => {
    setInsights(getRecurrenceInsights());
  };

  useEffect(() => {
    loadData();
    window.addEventListener('campusconnect_state_change', loadData);
    return () => window.removeEventListener('campusconnect_state_change', loadData);
  }, []);

  useEffect(() => {
    if (!auditToast) return;
    const t = setTimeout(() => setAuditToast(null), 3500);
    return () => clearTimeout(t);
  }, [auditToast]);

  const handleMarkInspected = (insight: RecurrenceInsight) => {
    setInsights((prev) =>
      prev.map((item) => (item.id === insight.id ? { ...item, status: 'inspected' } : item))
    );
    setAuditToast(`Preventive engineering audit scheduled for ${insight.building}.`);
  };

  const highCount = insights.filter((i) => i.severity === 'high' && i.status !== 'inspected').length;
  const scheduledCount = insights.filter((i) => i.status === 'inspected').length;
  const activeCount = insights.filter((i) => i.status !== 'inspected').length;

  const filteredInsights = insights.filter((item) => {
    if (filter === 'high') return item.severity === 'high';
    if (filter === 'medium') return item.severity === 'medium' || item.severity === 'low';
    if (filter === 'inspected') return item.status === 'inspected';
    return true;
  });

  return (
    <div className="space-y-7">
      {/* 1. HEADER & LIVE TELEMETRY */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200/80">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 border border-rose-200/80 font-mono text-[11px] font-semibold tracking-wider text-rose-800 uppercase">
            <Radar className="w-3.5 h-3.5 text-rose-600 animate-spin" style={{ animationDuration: '6s' }} />
            <span>Systemic Failure Detection</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Recurrence Radar
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
            Surfaces chronic infrastructure fatigue across dorms, labs, and academic blocks before major hardware breakdown occurs.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 shrink-0">
          <div className="px-4 py-2.5 rounded-2xl paper-surface text-center">
            <div className="text-lg font-extrabold text-amber-600 tabular-nums">{activeCount}</div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Active</div>
          </div>
          <div className="px-4 py-2.5 rounded-2xl paper-surface text-center">
            <div className="text-lg font-extrabold text-rose-600 tabular-nums">{highCount}</div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">High Risk</div>
          </div>
          <div className="px-4 py-2.5 rounded-2xl paper-surface text-center">
            <div className="text-lg font-extrabold text-emerald-700 tabular-nums">{scheduledCount}</div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Scheduled</div>
          </div>
        </div>
      </div>

      {/* Inline Audit Confirmation Banner */}
      {auditToast && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center justify-between gap-3 text-xs sm:text-sm font-medium shadow-2xs">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{auditToast}</span>
          </div>
          <button
            type="button"
            onClick={() => setAuditToast(null)}
            className="p-1 rounded-lg text-emerald-700 hover:bg-emerald-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-slate-200/60 border border-slate-200/90">
          {[
            { id: 'all', label: `All Patterns (${insights.length})` },
            { id: 'high', label: 'High Risk' },
            { id: 'medium', label: 'Moderate' },
            { id: 'inspected', label: 'Audits Scheduled' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as RadarFilter)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                filter === tab.id
                  ? 'bg-white text-emerald-800 shadow-sm ring-1 ring-emerald-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-[11px] font-mono text-slate-400">
          Clustered from historical ticket telemetry
        </span>
      </div>

      {/* 2. RECURRENCE PATTERN CARDS */}
      <div className="space-y-5">
        {filteredInsights.length === 0 ? (
          <div className="p-12 rounded-3xl paper-surface text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto opacity-80" />
            <h3 className="text-base font-bold text-slate-900">No patterns in this view</h3>
            <p className="text-xs font-mono text-slate-500">
              Try switching filters to view all detected campus recurrence clusters.
            </p>
          </div>
        ) : (
          filteredInsights.map((insight) => {
            const isHigh = insight.severity === 'high';
            const isInspected = insight.status === 'inspected';

            return (
              <div
                key={insight.id}
                className="paper-surface rounded-3xl overflow-hidden transition-all hover:shadow-xl"
              >
                {/* Top Severity Strip */}
                <div
                  className={`h-1.5 w-full ${
                    isInspected
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                      : isHigh
                      ? 'bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500'
                      : 'bg-gradient-to-r from-amber-400 to-yellow-500'
                  }`}
                />

                <div className="p-6 sm:p-8 space-y-5">
                  {/* Top Metadata Row */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200/80">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 text-[10px] font-mono font-bold px-2.5 py-1 rounded-full uppercase border ${
                          isHigh
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {isHigh ? (
                          <Flame className="w-3 h-3 text-rose-600" />
                        ) : (
                          <AlertTriangle className="w-3 h-3 text-amber-600" />
                        )}
                        {insight.severity} Severity Pattern
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2.5 py-1 rounded-full ${
                          CATEGORY_COLORS[insight.category]?.bg || 'bg-slate-100'
                        } ${CATEGORY_COLORS[insight.category]?.text || 'text-slate-800'}`}
                      >
                        {CATEGORY_LABELS[insight.category] || insight.category}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {insight.dateRange}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200/80 text-rose-700 font-bold">
                        {insight.incidentCount} Repeated Incidents
                      </span>
                    </div>
                  </div>

                  {/* Pattern Title & Location */}
                  <div className="space-y-1.5">
                    <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900">
                      {insight.title}
                    </h2>
                    <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
                      <Building2 className="w-4 h-4 text-emerald-600" />
                      <span>
                        Target Facility:{' '}
                        <strong className="text-slate-900">{insight.building}</strong>
                      </span>
                    </div>
                  </div>

                  {/* AI Observation Dark Card */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 text-slate-100 border border-slate-800 space-y-2 shadow-sm">
                    <span className="font-mono uppercase font-bold text-emerald-300 text-[10px] tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                      Root Cause Hypothesis (Gemini Flash)
                    </span>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                      {insight.aiObservation}
                    </p>
                  </div>

                  {/* Recommended Preventive Action */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-50/80 via-white to-teal-50/70 border border-emerald-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono uppercase font-bold text-emerald-800 block tracking-wider">
                        Recommended Engineering Remediation
                      </span>
                      <p className="text-xs sm:text-sm font-bold text-slate-900">
                        {insight.suggestedAction}
                      </p>
                    </div>

                    <div className="shrink-0 flex items-center">
                      {isInspected ? (
                        <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-300 font-mono font-bold text-xs">
                          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                          Inspection Scheduled
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleMarkInspected(insight)}
                          className="btn-primary text-xs whitespace-nowrap"
                        >
                          <Wrench className="w-3.5 h-3.5" />
                          <span>Schedule Preventive Audit</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Supporting Tickets Linkage */}
                  <div className="pt-1 text-xs text-slate-500 flex flex-wrap items-center gap-2 font-mono">
                    <span className="text-[11px] font-semibold">Corroborated Reports:</span>
                    {insight.supportingTicketIds.map((tid) => (
                      <Link
                        key={tid}
                        href={`/staff/tickets/${tid}`}
                        className="inline-flex items-center gap-1 font-bold px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-slate-800 hover:text-emerald-800 text-[11px] transition-colors"
                      >
                        <span>{tid}</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
