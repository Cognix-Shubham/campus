'use client';

import React, { useState, useEffect } from 'react';
import { getTickets } from '@/lib/data/store';
import { Ticket } from '@/lib/types';
import { CAMPUS_BUILDINGS } from '@/lib/constants';
import CampusPulseMap from '@/components/campus/CampusPulseMap';
import LivingCampus from '@/components/campus-3d/LivingCampus';
import { MapPin, Box, Layers } from 'lucide-react';

export default function CampusPulsePage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');

  const loadData = () => {
    setTickets(getTickets());
  };

  useEffect(() => {
    loadData();
    window.addEventListener('campusconnect_state_change', loadData);
    return () => window.removeEventListener('campusconnect_state_change', loadData);
  }, []);

  const activeTickets = tickets.filter((t) => t.status !== 'closed' && t.status !== 'resolved');
  const urgentCount = activeTickets.filter((t) => t.priority === 'urgent').length;

  return (
    <div className="space-y-6">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-5 border-b border-slate-200/80">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 font-mono text-[11px] font-semibold tracking-wider text-emerald-800 uppercase">
            <MapPin className="w-3.5 h-3.5 text-emerald-600" />
            <span>Geospatial Incident Telemetry</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Campus Pulse (Spatial Intelligence)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
            Real-time spatial heatmap of active maintenance incidents across academic, residential, library, and dining zones.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start lg:self-end">
          {/* Quick Telemetry Pills */}
          <div className="hidden sm:flex items-center gap-2">
            <div className="px-3 py-1.5 rounded-xl paper-surface text-xs font-mono">
              <span className="text-slate-500">Active: </span>
              <strong className="text-slate-900">{activeTickets.length}</strong>
            </div>
            <div className="px-3 py-1.5 rounded-xl paper-surface text-xs font-mono">
              <span className="text-slate-500">Urgent: </span>
              <strong className="text-rose-600">{urgentCount}</strong>
            </div>
            <div className="px-3 py-1.5 rounded-xl paper-surface text-xs font-mono">
              <span className="text-slate-500">Zones: </span>
              <strong className="text-emerald-700">{CAMPUS_BUILDINGS.length}</strong>
            </div>
          </div>

          {/* 2D / 3D Visual Switcher */}
          <div className="flex items-center gap-1 p-1 rounded-2xl bg-slate-200/70 border border-slate-200 shadow-2xs">
            <button
              type="button"
              onClick={() => setViewMode('2d')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                viewMode === '2d'
                  ? 'bg-white text-emerald-800 shadow-sm ring-1 ring-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>2D Sector Map</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                viewMode === '3d'
                  ? 'bg-gradient-to-r from-emerald-700 to-teal-700 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              <span>3D Living Campus</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main View Display */}
      {viewMode === '2d' ? (
        <CampusPulseMap tickets={tickets} />
      ) : (
        <div className="rounded-3xl overflow-hidden border border-slate-200/90 shadow-2xl shadow-slate-900/10 bg-white">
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
      )}
    </div>
  );
}
