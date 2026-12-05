'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import RouteGuard from '@/components/auth/RouteGuard';
import { 
  LayoutDashboard, 
  TicketCheck, 
  CopyCheck, 
  UserCheck2, 
  MapPin, 
  Radar, 
  BrainCircuit, 
  Settings, 
  Building2,
  LogOut,
  User
} from 'lucide-react';
import { getTickets, getDuplicates } from '@/lib/data/store';
import { useAuth } from '@/context/AuthContext';

function StaffSidebarNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [unassignedCount, setUnassignedCount] = useState(0);
  const [duplicateCount, setDuplicateCount] = useState(0);

  const refreshBadges = () => {
    const tickets = getTickets();
    const unassigned = tickets.filter(t => !t.assignedStaffId && t.status !== 'closed' && t.status !== 'resolved').length;
    setUnassignedCount(unassigned);

    const dups = getDuplicates();
    const pendingDups = dups.filter(d => d.status === 'pending').length;
    setDuplicateCount(pendingDups);
  };

  useEffect(() => {
    refreshBadges();
    window.addEventListener('campusconnect_state_change', refreshBadges);
    return () => window.removeEventListener('campusconnect_state_change', refreshBadges);
  }, []);

  const navItems = [
    { label: 'Overview', href: '/staff', icon: LayoutDashboard },
    { label: 'Tickets Queue', href: '/staff/tickets', icon: TicketCheck, badge: unassignedCount > 0 ? `${unassignedCount}` : undefined },
    { label: 'Duplicate Review', href: '/staff/duplicates', icon: CopyCheck, badge: duplicateCount > 0 ? `${duplicateCount}` : undefined, badgeColor: 'bg-amber-600' },
    { label: 'Smart Dispatch', href: '/staff/dispatch', icon: UserCheck2 },
    { label: 'Campus Pulse', href: '/staff/campus-pulse', icon: MapPin },
    { label: 'Recurrence Radar', href: '/staff/recurrence', icon: Radar },
    { label: 'Campus Brain AI', href: '/staff/campus-brain', icon: BrainCircuit, highlight: true },
    { label: 'Settings & Routing', href: '/staff/settings', icon: Settings },
  ];

  return (
    <div className="flex flex-col justify-between h-full space-y-6">
      <nav className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.href === '/staff' 
            ? pathname === '/staff' 
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all ${
                isActive
                  ? 'bg-emerald-50 text-emerald-900 font-bold ring-1 ring-emerald-200/80 shadow-2xs'
                  : item.highlight
                  ? 'text-emerald-700 font-semibold hover:bg-emerald-50/60'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-700' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>

              {item.badge && (
                <span
                  className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full text-white ${
                    item.badgeColor || 'bg-emerald-700'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* User profile & sign-out */}
      <div className="pt-4 border-t border-slate-200/80 space-y-3">
        <div className="flex items-center gap-2.5 px-2 text-xs">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center text-white font-mono text-[10px] font-bold shadow-xs">
            {user?.name?.[0] || 'S'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-semibold text-slate-900 truncate">{user?.name || 'Staff User'}</div>
            <div className="text-[10px] font-mono text-slate-500 capitalize">{user?.role || 'Staff'}</div>
          </div>
          <button
            onClick={async () => {
              await logout();
              router.push('/login');
            }}
            title="Sign out"
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* SLA Telemetry pill */}
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-[11px] font-mono space-y-1.5">
          <div className="flex items-center justify-between text-slate-500">
            <span>SLA COMPLIANCE</span>
            <span className="text-emerald-700 font-bold">94.2%</span>
          </div>
          <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-600 to-teal-500 h-full w-[94%] rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  return (
    <RouteGuard allowedRoles={['staff', 'admin']} portalName="Staff Command">
      <div className="min-h-screen flex flex-col md:flex-row">
        {/* Modern Sidebar Navigation */}
        <aside className="w-full md:w-64 shrink-0 border-r border-slate-200/80 bg-white/85 backdrop-blur-md flex flex-col justify-between p-4">
          <div className="space-y-4">
            {/* Header */}
            <div className="px-2 py-1 flex items-center justify-between pb-3 border-b border-slate-200/80">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-mono text-xs font-bold text-slate-900 tracking-wider uppercase">
                  Operations Desk
                </span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold">
                Live
              </span>
            </div>

            {/* Navigation Items in Suspense */}
            <Suspense fallback={<div className="h-48 animate-pulse bg-slate-100 rounded-xl" />}>
              <StaffSidebarNav />
            </Suspense>
          </div>
        </aside>

        {/* Main Operations Content */}
        <main className="flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </RouteGuard>
  );
}
