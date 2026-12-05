'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getTickets, updateTicketStatus } from '@/lib/data/store';
import { Ticket, TicketStatus } from '@/lib/types';
import {
  CATEGORY_LABELS,
  CATEGORY_COLORS,
  PRIORITY_LABELS,
  PRIORITY_COLORS,
  CAMPUS_BUILDINGS,
} from '@/lib/constants';
import {
  Search,
  ArrowUpDown,
  AlertTriangle,
  ChevronRight,
  Clock,
  TicketCheck,
  X,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';

export default function StaffTicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [buildingFilter, setBuildingFilter] = useState<string>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [sortField, setSortField] = useState<'createdAt' | 'priority' | 'slaDeadline'>('createdAt');
  const [sortAsc, setSortAsc] = useState<boolean>(false);

  const loadData = () => {
    setTickets(getTickets());
  };

  useEffect(() => {
    loadData();
    window.addEventListener('campusconnect_state_change', loadData);
    return () => window.removeEventListener('campusconnect_state_change', loadData);
  }, []);

  const filteredTickets = tickets
    .filter((t) => {
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (buildingFilter !== 'all' && t.building !== buildingFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          t.ticketNumber.toLowerCase().includes(q) ||
          t.title.toLowerCase().includes(q) ||
          t.studentName.toLowerCase().includes(q) ||
          t.building.toLowerCase().includes(q) ||
          (t.assignedStaffName && t.assignedStaffName.toLowerCase().includes(q))
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (sortField === 'priority') {
        const pWeight: Record<string, number> = { urgent: 4, high: 3, normal: 2, low: 1 };
        const diff = (pWeight[b.priority] || 0) - (pWeight[a.priority] || 0);
        return sortAsc ? -diff : diff;
      }
      if (sortField === 'slaDeadline') {
        const diff = new Date(a.slaDeadline).getTime() - new Date(b.slaDeadline).getTime();
        return sortAsc ? -diff : diff;
      }
      const diff = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return sortAsc ? -diff : diff;
    });

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(filteredTickets.map((t) => t.id));
    } else {
      setSelectedIds([]);
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulkStatus = (status: TicketStatus) => {
    if (selectedIds.length === 0) return;
    if (confirm(`Update ${selectedIds.length} tickets to ${status.toUpperCase()}?`)) {
      selectedIds.forEach((id) => {
        updateTicketStatus(id, status, 'Bulk Operations Dispatch');
      });
      setSelectedIds([]);
      loadData();
    }
  };

  const toggleSort = (field: 'createdAt' | 'priority' | 'slaDeadline') => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setCategoryFilter('all');
    setStatusFilter('all');
    setPriorityFilter('all');
    setBuildingFilter('all');
  };

  const hasActiveFilters =
    Boolean(search.trim()) ||
    categoryFilter !== 'all' ||
    statusFilter !== 'all' ||
    priorityFilter !== 'all' ||
    buildingFilter !== 'all';

  const openCount = tickets.filter((t) => t.status === 'open' || t.status === 'assigned').length;
  const urgentCount = tickets.filter(
    (t) => t.priority === 'urgent' && t.status !== 'closed' && t.status !== 'resolved'
  ).length;
  const overdueCount = tickets.filter(
    (t) => t.isOverdue && t.status !== 'closed' && t.status !== 'resolved'
  ).length;

  return (
    <div className="space-y-6">
      {/* 1. HEADER & LIVE TELEMETRY */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-5 border-b border-slate-200/80">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 font-mono text-[11px] font-semibold tracking-wider text-emerald-800 uppercase">
            <TicketCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Live Maintenance Operations</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Operations Incident Ledger
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
            Real-time multi-department maintenance tracking with SLA enforcement, filtering, and bulk contractor dispatch.
          </p>
        </div>

        {/* Summary KPI Pills or Bulk Action Bar */}
        {selectedIds.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2 p-2 rounded-2xl bg-slate-900 text-white text-xs font-mono shadow-lg">
            <span className="px-2.5 font-bold tabular-nums text-emerald-300">
              {selectedIds.length} selected
            </span>
            <button
              type="button"
              onClick={() => handleBulkStatus('in_progress')}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors cursor-pointer"
            >
              In Progress
            </button>
            <button
              type="button"
              onClick={() => handleBulkStatus('resolved')}
              className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition-colors cursor-pointer"
            >
              Resolve
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              aria-label="Clear selection"
              className="p-1.5 rounded-xl hover:bg-white/10 text-slate-300 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="px-3.5 py-2 rounded-2xl paper-surface text-center">
              <div className="text-base font-extrabold text-slate-900 tabular-nums">{tickets.length}</div>
              <div className="text-[10px] font-mono uppercase text-slate-500">Total</div>
            </div>
            <div className="px-3.5 py-2 rounded-2xl paper-surface text-center">
              <div className="text-base font-extrabold text-amber-600 tabular-nums">{openCount}</div>
              <div className="text-[10px] font-mono uppercase text-slate-500">Queued</div>
            </div>
            <div className="px-3.5 py-2 rounded-2xl paper-surface text-center">
              <div className="text-base font-extrabold text-rose-600 tabular-nums">
                {overdueCount > 0 ? overdueCount : urgentCount}
              </div>
              <div className="text-[10px] font-mono uppercase text-slate-500">
                {overdueCount > 0 ? 'Breached' : 'Urgent'}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. SEARCH & MULTI-FILTER BAR */}
      <div className="p-4 rounded-2xl paper-surface space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <div className="relative lg:col-span-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ticket, student, tech..."
              className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 bg-slate-50/80 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/80 text-xs font-mono font-semibold text-slate-700 focus:outline-none focus:bg-white focus:border-emerald-600 cursor-pointer"
          >
            <option value="all">All Sectors</option>
            <option value="plumbing">Plumbing</option>
            <option value="electricity">Electrical</option>
            <option value="cleanliness">Sanitation</option>
            <option value="internet">Network / IT</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/80 text-xs font-mono font-semibold text-slate-700 focus:outline-none focus:bg-white focus:border-emerald-600 cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="open">Open</option>
            <option value="assigned">Assigned</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
            <option value="reopened">Reopened</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/80 text-xs font-mono font-semibold text-slate-700 focus:outline-none focus:bg-white focus:border-emerald-600 cursor-pointer"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="normal">Normal</option>
            <option value="low">Low</option>
          </select>

          <select
            value={buildingFilter}
            onChange={(e) => setBuildingFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/80 text-xs font-mono font-semibold text-slate-700 focus:outline-none focus:bg-white focus:border-emerald-600 truncate cursor-pointer"
          >
            <option value="all">All Buildings</option>
            {CAMPUS_BUILDINGS.map((b) => (
              <option key={b.id} value={b.building}>
                {b.buildingCode} - {b.building}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 pt-1">
          <span>
            Showing <strong className="text-slate-900">{filteredTickets.length}</strong> of{' '}
            <strong className="text-slate-900">{tickets.length}</strong> incidents
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-800 font-bold cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* 3. MODERN LEDGER TABLE */}
      <div className="paper-surface rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 text-slate-200 font-mono uppercase tracking-wider text-[11px]">
              <tr>
                <th className="p-3.5 w-10">
                  <input
                    type="checkbox"
                    aria-label="Select all filtered tickets"
                    onChange={handleSelectAll}
                    checked={
                      selectedIds.length === filteredTickets.length && filteredTickets.length > 0
                    }
                    className="rounded border-slate-600 accent-emerald-500 cursor-pointer"
                  />
                </th>
                <th
                  className={`p-3.5 cursor-pointer select-none transition-colors hover:text-white ${
                    sortField === 'createdAt' ? 'text-emerald-300' : ''
                  }`}
                  onClick={() => toggleSort('createdAt')}
                >
                  <div className="flex items-center gap-1">
                    <span>Incident</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Facility</th>
                <th
                  className={`p-3.5 cursor-pointer select-none transition-colors hover:text-white ${
                    sortField === 'priority' ? 'text-emerald-300' : ''
                  }`}
                  onClick={() => toggleSort('priority')}
                >
                  <div className="flex items-center gap-1">
                    <span>Priority</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Assigned Staff</th>
                <th
                  className={`p-3.5 cursor-pointer select-none transition-colors hover:text-white ${
                    sortField === 'slaDeadline' ? 'text-emerald-300' : ''
                  }`}
                  onClick={() => toggleSort('slaDeadline')}
                >
                  <div className="flex items-center gap-1">
                    <span>SLA Target</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="p-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-12 text-center space-y-2">
                    <CheckCircle2 className="w-7 h-7 text-emerald-600 mx-auto opacity-80" />
                    <div className="text-sm font-bold text-slate-900">No matching tickets</div>
                    <div className="text-xs font-mono text-slate-500">
                      Try clearing your search or adjusting filter criteria.
                    </div>
                  </td>
                </tr>
              ) : (
                filteredTickets.map((t) => {
                  const isSelected = selectedIds.includes(t.id);
                  const isBreached =
                    t.isOverdue && t.status !== 'closed' && t.status !== 'resolved';

                  return (
                    <tr
                      key={t.id}
                      className={`transition-colors group ${
                        isSelected
                          ? 'bg-emerald-50/70'
                          : 'hover:bg-slate-50/90'
                      }`}
                    >
                      <td className="p-3.5">
                        <input
                          type="checkbox"
                          aria-label={`Select ${t.ticketNumber}`}
                          checked={isSelected}
                          onChange={() => toggleSelect(t.id)}
                          className="rounded border-slate-300 accent-emerald-600 cursor-pointer"
                        />
                      </td>
                      <td className="p-3.5">
                        <Link
                          href={`/staff/tickets/${t.id}`}
                          className="font-mono font-bold text-emerald-700 hover:text-emerald-800 hover:underline"
                        >
                          {t.ticketNumber}
                        </Link>
                        <div className="text-slate-900 font-semibold truncate max-w-xs mt-0.5">
                          {t.title}
                        </div>
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap ${
                            CATEGORY_COLORS[t.category]?.bg || 'bg-slate-100'
                          } ${CATEGORY_COLORS[t.category]?.text || 'text-slate-800'}`}
                        >
                          {CATEGORY_LABELS[t.category] || t.category}
                        </span>
                      </td>
                      <td className="p-3.5 font-mono text-[11px]">
                        <div className="text-slate-900 font-semibold">
                          {t.building.split('(')[0].trim()}
                        </div>
                        <div className="text-slate-500">
                          Fl. {t.floor || 'G'} • {t.room}
                        </div>
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border ${
                            PRIORITY_COLORS[t.priority]?.bg || 'bg-slate-100'
                          } ${PRIORITY_COLORS[t.priority]?.text || 'text-slate-800'}`}
                        >
                          {PRIORITY_LABELS[t.priority] || t.priority}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border whitespace-nowrap ${
                            t.status === 'resolved' || t.status === 'closed'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : t.status === 'in_progress'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : t.status === 'reopened'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {t.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-3.5 font-mono text-[11px] text-slate-800">
                        {t.assignedStaffName ? (
                          <span className="font-semibold">{t.assignedStaffName}</span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">
                            Unassigned
                          </span>
                        )}
                      </td>
                      <td className="p-3.5 font-mono text-[11px]">
                        {isBreached ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-bold whitespace-nowrap">
                            <AlertTriangle className="w-3 h-3" /> SLA Breach
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-slate-500 whitespace-nowrap">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {t.slaTargetHours}h Target
                          </span>
                        )}
                      </td>
                      <td className="p-3.5 text-right">
                        <Link
                          href={`/staff/tickets/${t.id}`}
                          className="btn-secondary text-[11px] px-3 py-1.5 whitespace-nowrap"
                        >
                          <span>Manage</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
