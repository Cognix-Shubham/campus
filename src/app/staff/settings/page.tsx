'use client';

import React, { useState } from 'react';
import { DEPARTMENT_MAPPINGS, SLA_HOURS_MATRIX, CAMPUS_BUILDINGS } from '@/lib/constants';
import { Category, Priority } from '@/lib/types';
import { resetToDemoData } from '@/lib/data/store';
import {
  Settings,
  RotateCcw,
  CheckCircle2,
  Droplets,
  Zap,
  ShieldCheck,
  Wifi,
  Clock,
  Building2,
  Sliders,
  AlertTriangle,
} from 'lucide-react';

const CATEGORY_UI: Record<
  Category,
  {
    label: string;
    gradient: string;
    pill: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  plumbing: {
    label: 'Plumbing & Water',
    gradient: 'from-sky-500 to-cyan-600',
    pill: 'bg-sky-50 text-sky-700 border-sky-200',
    icon: Droplets,
  },
  electricity: {
    label: 'Electrical & Power',
    gradient: 'from-amber-500 to-orange-600',
    pill: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: Zap,
  },
  cleanliness: {
    label: 'Housekeeping & Sanitation',
    gradient: 'from-emerald-500 to-teal-600',
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: ShieldCheck,
  },
  internet: {
    label: 'IT & Wi-Fi Network',
    gradient: 'from-violet-500 to-purple-600',
    pill: 'bg-violet-50 text-violet-700 border-violet-200',
    icon: Wifi,
  },
};

export default function StaffSettingsPage() {
  const [departments, setDepartments] = useState<Record<Category, string>>(DEPARTMENT_MAPPINGS);
  const [slaMatrix, setSlaMatrix] =
    useState<Record<Category, Record<Priority, number>>>(SLA_HOURS_MATRIX);
  const [saved, setSaved] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleSlaChange = (cat: Category, priority: Priority, value: string) => {
    const parsed = Math.max(1, Math.min(168, Number(value) || 1));
    setSlaMatrix((prev) => ({
      ...prev,
      [cat]: {
        ...prev[cat],
        [priority]: parsed,
      },
    }));
  };

  const handleRestoreDefaults = () => {
    setDepartments(DEPARTMENT_MAPPINGS);
    setSlaMatrix(SLA_HOURS_MATRIX);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleReset = () => {
    if (confirm('Reset entire CampusConnect database and operational state back to initial seed data?')) {
      resetToDemoData();
      setResetSuccess(true);
      setTimeout(() => setResetSuccess(false), 3500);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* 1. HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200/80">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 font-mono text-[11px] font-semibold tracking-wider text-emerald-800 uppercase">
            <Settings className="w-3.5 h-3.5 text-emerald-600" />
            <span>Operations &amp; Routing Configuration</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            System Routing Parameters
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
            Configure automated AI intake department mappings, tune SLA escalation thresholds, and manage registered campus zones.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleRestoreDefaults}
            className="btn-secondary text-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restore Defaults</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="btn-primary text-xs"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{saved ? 'Configuration Saved!' : 'Save Configuration'}</span>
          </button>
        </div>
      </div>

      {/* Inline Feedback Banners */}
      {saved && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-2.5 text-xs sm:text-sm font-medium shadow-2xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Routing mappings and SLA target parameters updated for active operations.</span>
        </div>
      )}

      {resetSuccess && (
        <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 text-sky-900 flex items-center gap-2.5 text-xs sm:text-sm font-medium shadow-2xs">
          <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0" />
          <span>Application restored to initial factory demo seed data successfully.</span>
        </div>
      )}

      {/* 2. AUTOMATED DEPARTMENT ROUTING CARDS */}
      <div className="paper-surface rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200/80">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-700" />
              <span>Automated Department Routing Map</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              When Gemini classifies a student complaint, incidents route directly to these designated campus teams.
            </p>
          </div>
          <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold self-start sm:self-auto">
            4 Active Routes
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(Object.entries(departments) as [Category, string][]).map(([cat, dept]) => {
            const meta = CATEGORY_UI[cat];
            const Icon = meta.icon;
            return (
              <div
                key={cat}
                className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:border-emerald-300 hover:bg-white transition-all space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-9 h-9 rounded-xl bg-gradient-to-br ${meta.gradient} text-white flex items-center justify-center shadow-xs`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">
                        {meta.label}
                      </span>
                      <span className="text-[10px] font-mono uppercase text-slate-400">
                        Key: {cat}
                      </span>
                    </div>
                  </div>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${meta.pill}`}>
                    AUTO-ROUTE
                  </span>
                </div>

                <input
                  type="text"
                  aria-label={`${meta.label} target department`}
                  value={dept}
                  onChange={(e) => setDepartments({ ...departments, [cat]: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all"
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. INTERACTIVE SLA COMMITMENT MATRIX */}
      <div className="paper-surface rounded-3xl overflow-hidden">
        <div className="p-6 sm:p-8 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-700" />
              <span>SLA Resolution Window (Hours)</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Maximum target turnaround between ticket intake and verified technician resolution before SLA breach alerts trigger.
            </p>
          </div>
          <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full self-start sm:self-auto">
            Editable Thresholds
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 text-slate-200 font-mono uppercase text-[11px]">
              <tr>
                <th className="p-4 font-semibold">Category</th>
                <th className="p-4 font-semibold text-rose-300">Urgent (Hrs)</th>
                <th className="p-4 font-semibold text-amber-300">High (Hrs)</th>
                <th className="p-4 font-semibold text-sky-300">Normal (Hrs)</th>
                <th className="p-4 font-semibold text-slate-300">Low (Hrs)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-xs bg-white">
              {(Object.entries(slaMatrix) as [Category, Record<Priority, number>][]).map(
                ([cat, hours]) => {
                  const meta = CATEGORY_UI[cat];
                  const Icon = meta.icon;
                  return (
                    <tr key={cat} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4 font-sans">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-7 h-7 rounded-lg bg-gradient-to-br ${meta.gradient} text-white flex items-center justify-center shrink-0`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          <span className="font-bold text-slate-900">{meta.label}</span>
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-50 border border-rose-200">
                          <input
                            type="number"
                            min={1}
                            max={168}
                            value={hours.urgent}
                            onChange={(e) => handleSlaChange(cat, 'urgent', e.target.value)}
                            className="w-10 bg-transparent text-rose-700 font-bold focus:outline-none text-center"
                          />
                          <span className="text-rose-500 text-[10px]">h</span>
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 border border-amber-200">
                          <input
                            type="number"
                            min={1}
                            max={168}
                            value={hours.high}
                            onChange={(e) => handleSlaChange(cat, 'high', e.target.value)}
                            className="w-10 bg-transparent text-amber-700 font-bold focus:outline-none text-center"
                          />
                          <span className="text-amber-500 text-[10px]">h</span>
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-sky-50 border border-sky-200">
                          <input
                            type="number"
                            min={1}
                            max={168}
                            value={hours.normal}
                            onChange={(e) => handleSlaChange(cat, 'normal', e.target.value)}
                            className="w-10 bg-transparent text-sky-800 font-bold focus:outline-none text-center"
                          />
                          <span className="text-sky-600 text-[10px]">h</span>
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 border border-slate-200">
                          <input
                            type="number"
                            min={1}
                            max={168}
                            value={hours.low}
                            onChange={(e) => handleSlaChange(cat, 'low', e.target.value)}
                            className="w-10 bg-transparent text-slate-700 font-bold focus:outline-none text-center"
                          />
                          <span className="text-slate-500 text-[10px]">h</span>
                        </div>
                      </td>
                    </tr>
                  );
                }
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. REGISTERED CAMPUS ZONES OVERVIEW */}
      <div className="paper-surface rounded-3xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-700" />
              <span>Monitored Campus Facilities ({CAMPUS_BUILDINGS.length})</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Registered zones synced with the 3D Living Campus twin and spatial deduplication engine.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {CAMPUS_BUILDINGS.map((b) => (
            <div
              key={b.id}
              className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/80 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 truncate">{b.building}</div>
                <div className="text-[11px] font-mono text-slate-500">
                  {b.floors.length} Floors • {b.type}
                </div>
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-emerald-700 shrink-0">
                {b.buildingCode}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 5. FACTORY STATE RESET CARD */}
      <div className="p-6 rounded-3xl bg-rose-50/70 border border-rose-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Factory State Reset</h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Restores all sample tickets, duplicates, and recurrence radar clusters back to original demonstration state.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-300 font-semibold text-xs transition-all shadow-2xs cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Factory Demo Data</span>
        </button>
      </div>
    </div>
  );
}
