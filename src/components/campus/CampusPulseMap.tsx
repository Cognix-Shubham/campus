'use client';

import React, { useState } from 'react';
import {
  CAMPUS_BUILDINGS,
  CATEGORY_COLORS,
  CATEGORY_LABELS,
  PRIORITY_COLORS,
} from '@/lib/constants';
import { Category, Ticket } from '@/lib/types';
import {
  MapPin,
  Building2,
  ArrowRight,
  Droplets,
  Zap,
  ShieldCheck,
  Wifi,
  Activity,
  Layers,
} from 'lucide-react';
import Link from 'next/link';

interface CampusPulseMapProps {
  tickets: Ticket[];
  onSelectBuilding?: (buildingName: string) => void;
  selectedBuilding?: string | null;
}

const CATEGORY_FILTER_META: {
  id: 'all' | Category;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'all', label: 'All' },
  { id: 'plumbing', label: 'Plumbing', icon: Droplets },
  { id: 'electricity', label: 'Electrical', icon: Zap },
  { id: 'cleanliness', label: 'Sanitation', icon: ShieldCheck },
  { id: 'internet', label: 'Wi-Fi', icon: Wifi },
];

export default function CampusPulseMap({
  tickets,
  onSelectBuilding,
  selectedBuilding: externalSelected,
}: CampusPulseMapProps) {
  const [internalSelected, setInternalSelected] = useState<string | null>(
    CAMPUS_BUILDINGS[0].building
  );
  const [activeCategory, setActiveCategory] = useState<'all' | Category>('all');

  const selectedBuilding =
    externalSelected !== undefined ? externalSelected : internalSelected;

  const handleSelect = (bName: string) => {
    setInternalSelected(bName);
    if (onSelectBuilding) onSelectBuilding(bName);
  };

  // Group open tickets by building
  const buildingTicketStats: Record<
    string,
    {
      total: number;
      plumbing: number;
      electricity: number;
      cleanliness: number;
      internet: number;
      urgent: number;
    }
  > = {};

  CAMPUS_BUILDINGS.forEach((b) => {
    buildingTicketStats[b.building] = {
      total: 0,
      plumbing: 0,
      electricity: 0,
      cleanliness: 0,
      internet: 0,
      urgent: 0,
    };
  });

  tickets.forEach((t) => {
    if (t.status !== 'closed' && t.status !== 'resolved') {
      const stats = buildingTicketStats[t.building];
      if (stats) {
        stats.total += 1;
        stats[t.category] += 1;
        if (t.priority === 'urgent') stats.urgent += 1;
      }
    }
  });

  const selectedTickets = tickets.filter(
    (t) =>
      t.building === selectedBuilding &&
      t.status !== 'closed' &&
      t.status !== 'resolved' &&
      (activeCategory === 'all' || t.category === activeCategory)
  );
  const selectedBuildingObj = CAMPUS_BUILDINGS.find(
    (b) => b.building === selectedBuilding
  );
  const selectedStats = selectedBuilding
    ? buildingTicketStats[selectedBuilding]
    : undefined;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 paper-surface rounded-3xl p-5 sm:p-6">
      {/* Left: 2D Spatial Heatmap Radar */}
      <div className="lg:col-span-8 flex flex-col space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/80">
          <div>
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 font-mono uppercase tracking-wider">
              <Activity className="w-4 h-4 text-emerald-600" />
              <span>Campus Operational Pulse (Spatial Grid)</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Live incident density across {CAMPUS_BUILDINGS.length} monitored zones. Click any building node to inspect.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-xl text-xs font-mono">
            {CATEGORY_FILTER_META.map((cat) => {
              const Icon = cat.icon;
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white text-emerald-800 font-bold shadow-xs ring-1 ring-slate-200/80'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {Icon && <Icon className="w-3 h-3" />}
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dark Blueprint Radar Heatmap Canvas */}
        <div className="relative w-full h-[460px] bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-inner select-none">
          {/* Subtle Ambient Glows */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.12) 0%, rgba(15, 23, 42, 0) 65%)',
            }}
          />

          {/* Blueprint Grid, Radar Rings & Telemetry Lines */}
          <svg
            className="absolute inset-0 w-full h-full"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern
                id="campus-blueprint-grid"
                width="36"
                height="36"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 36 0 L 0 0 0 36"
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.08)"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#campus-blueprint-grid)" />

            {/* Concentric Radar Rings */}
            <circle
              cx="50%"
              cy="50%"
              r="18%"
              fill="none"
              stroke="rgba(16, 185, 129, 0.16)"
              strokeDasharray="4 4"
            />
            <circle
              cx="50%"
              cy="50%"
              r="34%"
              fill="none"
              stroke="rgba(56, 189, 248, 0.14)"
              strokeDasharray="4 4"
            />
            <circle
              cx="50%"
              cy="50%"
              r="48%"
              fill="none"
              stroke="rgba(148, 163, 184, 0.1)"
            />

            {/* Dynamic Telemetry Links to All Buildings */}
            {CAMPUS_BUILDINGS.map((b) => (
              <line
                key={`link-${b.id}`}
                x1="50%"
                y1="50%"
                x2={`${b.mapPosition.x}%`}
                y2={`${b.mapPosition.y}%`}
                stroke={
                  selectedBuilding === b.building
                    ? 'rgba(52, 211, 153, 0.65)'
                    : 'rgba(56, 189, 248, 0.25)'
                }
                strokeWidth={selectedBuilding === b.building ? '2' : '1.2'}
                strokeDasharray="4 4"
              />
            ))}
          </svg>

          {/* Building Interactive Heat Nodes */}
          {CAMPUS_BUILDINGS.map((b) => {
            const stats = buildingTicketStats[b.building] || {
              total: 0,
              plumbing: 0,
              electricity: 0,
              cleanliness: 0,
              internet: 0,
              urgent: 0,
            };
            const isSelected = selectedBuilding === b.building;
            const categoryMatchCount =
              activeCategory === 'all' ? stats.total : stats[activeCategory] || 0;
            const hasUrgent = stats.urgent > 0 && categoryMatchCount > 0;

            return (
              <button
                key={b.id}
                type="button"
                onClick={() => handleSelect(b.building)}
                style={{
                  left: `${b.mapPosition.x}%`,
                  top: `${b.mapPosition.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className={`absolute cursor-pointer transition-all duration-200 group ${
                  isSelected ? 'scale-105 z-30' : 'hover:scale-105 z-20'
                }`}
              >
                {/* Dynamic Heat Halo */}
                {categoryMatchCount > 0 && (
                  <span
                    className={`pointer-events-none absolute -inset-3 rounded-3xl blur-md transition-opacity ${
                      hasUrgent
                        ? 'bg-rose-500/35 animate-pulse'
                        : 'bg-amber-400/25'
                    }`}
                  />
                )}

                <div
                  className={`relative px-3 py-2.5 rounded-2xl border backdrop-blur-xl transition-all flex flex-col items-center min-w-[120px] ${
                    isSelected
                      ? 'bg-emerald-950/95 text-white border-emerald-400 ring-4 ring-emerald-400/25 shadow-2xl'
                      : 'bg-slate-900/90 text-slate-100 border-slate-700/80 hover:border-emerald-400/60 shadow-lg'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span
                      className={`text-[10px] font-mono font-bold tracking-wider ${
                        isSelected ? 'text-emerald-300' : 'text-sky-300'
                      }`}
                    >
                      {b.buildingCode}
                    </span>
                    {hasUrgent ? (
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500" />
                      </span>
                    ) : categoryMatchCount > 0 ? (
                      <span className="w-2 h-2 rounded-full bg-amber-400" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    )}
                  </div>

                  <span className="text-[11px] font-semibold truncate max-w-[130px] text-center">
                    {b.building.split('(')[0].trim()}
                  </span>

                  <div
                    className={`mt-1.5 font-mono text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      hasUrgent
                        ? 'bg-rose-500/20 text-rose-200 border-rose-400/30'
                        : categoryMatchCount > 0
                        ? 'bg-amber-500/20 text-amber-200 border-amber-400/30'
                        : 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25'
                    }`}
                  >
                    {categoryMatchCount > 0 ? `${categoryMatchCount} Active` : 'Nominal'}
                  </div>
                </div>
              </button>
            );
          })}

          {/* Bottom Intensity Legend */}
          <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            <div className="flex flex-wrap items-center gap-3 px-3 py-1.5 rounded-full bg-slate-900/85 backdrop-blur-md border border-slate-700/80 text-[10px] font-mono text-slate-300 pointer-events-auto">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                Urgent Risk
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                Active Load
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                Nominal
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/85 backdrop-blur-md border border-slate-700/80 text-[10px] font-mono text-emerald-300">
              <Layers className="w-3 h-3" />
              <span>SPATIAL GRID LIVE</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Selected Facility Inspector */}
      <div className="lg:col-span-4 flex flex-col space-y-4">
        {/* Dark Facility Telemetry Header Card */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 text-white shadow-lg space-y-3">
          <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
            <span className="font-mono text-xs font-bold text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" />
              {selectedBuildingObj?.buildingCode} Inspector
            </span>
            <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-slate-200">
              {selectedTickets.length} open
            </span>
          </div>

          <div>
            <h3 className="text-base font-bold text-white leading-snug">
              {selectedBuilding}
            </h3>
            <p className="text-[11px] font-mono text-slate-300 mt-1">
              {selectedBuildingObj?.type.toUpperCase()} • {selectedBuildingObj?.floors.length} Floors • {selectedBuildingObj?.rooms.length} Sectors
            </p>
          </div>

          {/* Mini Category Breakdown Pills */}
          {selectedStats && (
            <div className="grid grid-cols-4 gap-1.5 pt-1 text-center font-mono text-[10px]">
              <div className="p-1.5 rounded-lg bg-white/5 border border-white/10">
                <div className="text-sky-300 font-bold">{selectedStats.plumbing}</div>
                <div className="text-slate-400">Plumb</div>
              </div>
              <div className="p-1.5 rounded-lg bg-white/5 border border-white/10">
                <div className="text-amber-300 font-bold">{selectedStats.electricity}</div>
                <div className="text-slate-400">Elec</div>
              </div>
              <div className="p-1.5 rounded-lg bg-white/5 border border-white/10">
                <div className="text-emerald-300 font-bold">{selectedStats.cleanliness}</div>
                <div className="text-slate-400">Clean</div>
              </div>
              <div className="p-1.5 rounded-lg bg-white/5 border border-white/10">
                <div className="text-violet-300 font-bold">{selectedStats.internet}</div>
                <div className="text-slate-400">Wi-Fi</div>
              </div>
            </div>
          )}
        </div>

        {/* Ticket List in Selected Facility */}
        <div className="flex-1 space-y-2.5 max-h-[340px] overflow-y-auto pr-0.5">
          {selectedTickets.length === 0 ? (
            <div className="p-8 text-center text-xs font-mono text-slate-500 border border-dashed border-slate-300 rounded-2xl bg-slate-50/70">
              No unresolved tickets matching current filter in this facility.
            </div>
          ) : (
            selectedTickets.map((t) => (
              <Link
                key={t.id}
                href={`/staff/tickets/${t.id}`}
                className="p-3.5 rounded-2xl border border-slate-200/90 bg-white hover:border-emerald-300 hover:shadow-md transition-all block space-y-1.5 group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-emerald-700">
                    {t.ticketNumber}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        CATEGORY_COLORS[t.category]?.bg || 'bg-slate-100'
                      } ${CATEGORY_COLORS[t.category]?.text || 'text-slate-700'}`}
                    >
                      {CATEGORY_LABELS[t.category]}
                    </span>
                    <span
                      className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full border ${
                        PRIORITY_COLORS[t.priority]?.bg || 'bg-slate-100'
                      } ${PRIORITY_COLORS[t.priority]?.text || 'text-slate-800'}`}
                    >
                      {t.priority}
                    </span>
                  </div>
                </div>
                <div className="text-xs sm:text-sm font-semibold text-slate-900 group-hover:text-emerald-700 truncate">
                  {t.title}
                </div>
                <div className="text-[11px] text-slate-500 font-mono flex items-center justify-between pt-0.5">
                  <span className="truncate">
                    Fl. {t.floor || 'G'} • {t.room}
                  </span>
                  <span className="flex items-center text-emerald-700 font-bold shrink-0 ml-2">
                    Inspect
                    <ArrowRight className="w-3 h-3 ml-0.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
