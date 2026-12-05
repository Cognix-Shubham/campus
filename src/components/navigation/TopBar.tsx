'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  Building2,
  Bell,
  Sparkles,
  RotateCcw,
  ArrowRight,
  Scan,
  LayoutGrid,
  GraduationCap,
  Shield,
  Workflow,
  BrainCircuit,
  CheckCircle2,
  LogIn,
  LogOut,
  UserPlus,
  ChevronDown,
  Lock,
  User,
} from 'lucide-react';
import {
  getNotifications,
  getTickets,
  markAllNotificationsAsRead,
  resetToDemoData,
} from '@/lib/data/store';
import { NotificationItem } from '@/lib/types';
import FaceRecognitionModal from '@/components/auth/FaceRecognitionModal';

export default function TopBar() {
  const { user, role, isAuthenticated, isLoading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [activeTicketsCount, setActiveTicketsCount] = useState<number>(0);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [isFaceModalOpen, setIsFaceModalOpen] = useState(false);
  const [biometricVerifiedUser, setBiometricVerifiedUser] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const notifContainerRef = useRef<HTMLDivElement>(null);
  const accountContainerRef = useRef<HTMLDivElement>(null);

  const refreshState = () => {
    setNotifications(getNotifications());
    const openCount = getTickets().filter(
      (t) => t.status !== 'closed' && t.status !== 'resolved'
    ).length;
    setActiveTicketsCount(openCount);
  };

  useEffect(() => {
    refreshState();
    window.addEventListener('campusconnect_state_change', refreshState);
    return () => window.removeEventListener('campusconnect_state_change', refreshState);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifContainerRef.current && !notifContainerRef.current.contains(e.target as Node)) {
        setShowNotifs(false);
      }
      if (accountContainerRef.current && !accountContainerRef.current.contains(e.target as Node)) {
        setShowAccountMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const isStaffOrAdmin = role === 'staff' || role === 'admin';
  const isStudent = role === 'student';

  const handleResetData = () => {
    if (confirm('Reset CampusConnect demo data back to factory state?')) {
      resetToDemoData();
      setToastMessage('Demo data restored to factory state.');
    }
  };

  const handleBiometricVerified = (data: { name: string; studentId: string }) => {
    setBiometricVerifiedUser(data.name);
    setToastMessage(`Face ID verified for ${data.name} (${data.studentId}).`);
  };

  const handleSignOut = async () => {
    setShowAccountMenu(false);
    await logout();
    setToastMessage('Signed out successfully.');
    router.push('/login');
  };

  const roleBadgeLabel =
    role === 'admin' ? 'Director' : role === 'staff' ? 'Staff' : 'Student';

  const roleBadgeStyle =
    role === 'admin'
      ? 'bg-violet-50 text-violet-700 border-violet-200'
      : role === 'staff'
      ? 'bg-sky-50 text-sky-700 border-sky-200'
      : 'bg-emerald-50 text-emerald-700 border-emerald-200';

  const roleDotColor =
    role === 'admin'
      ? 'bg-violet-500'
      : role === 'staff'
      ? 'bg-sky-500'
      : 'bg-emerald-500';

  const navItems = [
    {
      label: 'Overview',
      href: '/',
      icon: LayoutGrid,
      isActive: pathname === '/',
      locked: false,
    },
    {
      label: 'Student Portal',
      href: isAuthenticated && isStudent ? '/student' : '/login?role=student&next=/student',
      icon: GraduationCap,
      isActive: pathname.startsWith('/student'),
      locked: !isAuthenticated || !isStudent,
    },
    {
      label: 'Staff Command',
      href: isAuthenticated && isStaffOrAdmin ? '/staff' : '/login?role=staff&next=/staff',
      icon: Shield,
      isActive: pathname.startsWith('/staff'),
      badge: isAuthenticated && isStaffOrAdmin && activeTicketsCount > 0 ? activeTicketsCount : undefined,
      locked: !isAuthenticated || !isStaffOrAdmin,
    },
    {
      label: 'Features',
      href: '/features',
      icon: Sparkles,
      isActive: pathname === '/features',
      locked: false,
    },
    {
      label: 'Workflow',
      href: '/how-it-works',
      icon: Workflow,
      isActive: pathname === '/how-it-works',
      locked: false,
    },
  ];

  const getInitials = (name?: string) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-slate-200/85 bg-white/90 backdrop-blur-xl shadow-[0_6px_28px_-10px_rgba(15,23,42,0.08)]">
        {/* ROW 1: Brand & Account / Quick Action Utilities */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 flex items-center justify-center text-white shadow-md shadow-emerald-900/20 group-hover:scale-105 transition-transform">
              <Building2 className="w-5 h-5" />
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-white animate-pulse" />
            </div>
            <div className="leading-tight">
              <span className="text-lg font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
                CampusConnect
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-800 border border-emerald-200/90 font-bold tracking-wider">
                  OPS
                </span>
              </span>
              <p className="text-[11px] text-slate-500 font-mono tracking-tight">
                AI Operations Twin
              </p>
            </div>
          </Link>

          {/* Right Controls: Auth Account / Sign In + Utilities */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* AI Brain Shortcut */}
            <Link
              href={
                isAuthenticated && isStaffOrAdmin
                  ? '/staff/campus-brain'
                  : '/login?role=staff&next=/staff/campus-brain'
              }
              title="Open Campus Brain AI Console"
              className="group inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-emerald-950 text-emerald-300 hover:text-emerald-200 text-xs sm:text-sm font-mono font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.03] hover:shadow-md hover:shadow-emerald-900/25 hover:ring-2 hover:ring-emerald-400/40 whitespace-nowrap"
            >
              <BrainCircuit className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform duration-200" />
              <span>AI Brain</span>
            </Link>

            {/* Face ID Biometric Trigger */}
            <button
              type="button"
              onClick={() => setIsFaceModalOpen(true)}
              className={`group inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-mono font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.03] hover:shadow-md hover:shadow-emerald-900/10 cursor-pointer whitespace-nowrap ${
                biometricVerifiedUser
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:border-emerald-400'
                  : 'bg-white border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/70 text-slate-700 hover:text-emerald-800 shadow-2xs'
              }`}
              title="Launch AI Face Recognition Scanner"
            >
              <Scan className="w-4 h-4 text-emerald-600 group-hover:scale-110 transition-transform duration-200" />
              <span>
                {biometricVerifiedUser
                  ? `${biometricVerifiedUser.split(' ')[0]} ✓`
                  : 'Face ID'}
              </span>
            </button>

            {/* STRICT AUTH ACCOUNT CONTROL */}
            {isLoading ? (
              <div className="h-9 w-36 rounded-xl bg-slate-100 animate-pulse border border-slate-200" />
            ) : isAuthenticated && user ? (
              <div ref={accountContainerRef} className="relative">
                <button
                  type="button"
                  onClick={() => setShowAccountMenu((prev) => !prev)}
                  className="group flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-emerald-400 hover:shadow-md hover:shadow-emerald-900/10 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer shadow-2xs"
                >
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-600 to-teal-700 text-white font-mono text-[11px] font-bold flex items-center justify-center shadow-2xs">
                    {getInitials(user.name)}
                  </div>
                  <div className="text-left leading-tight">
                    <div className="text-xs sm:text-sm font-bold text-slate-900 max-w-[130px] truncate">
                      {user.name}
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full border ${roleBadgeStyle}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${roleDotColor}`} />
                    {roleBadgeLabel}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-700 transition-colors" />
                </button>

                {showAccountMenu && (
                  <div className="absolute right-0 mt-2.5 w-72 rounded-2xl bg-white border border-slate-200 shadow-2xl shadow-slate-900/15 p-3.5 z-50 space-y-3">
                    <div className="pb-2.5 border-b border-slate-100 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900 truncate">
                          {user.name}
                        </span>
                        <span
                          className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full border ${roleBadgeStyle}`}
                        >
                          {roleBadgeLabel}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 font-mono truncate">
                        {user.email}
                      </div>
                      {user.department && (
                        <div className="text-[11px] text-emerald-700 font-medium truncate">
                          {user.department}
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <Link
                        href={isStaffOrAdmin ? '/staff' : '/student'}
                        onClick={() => setShowAccountMenu(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
                      >
                        {isStaffOrAdmin ? (
                          <Shield className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <GraduationCap className="w-4 h-4 text-emerald-600" />
                        )}
                        <span>
                          {isStaffOrAdmin ? 'Open Staff Command' : 'Open Student Portal'}
                        </span>
                      </Link>

                      {isStudent && (
                        <Link
                          href="/student/profile"
                          onClick={() => setShowAccountMenu(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
                        >
                          <User className="w-4 h-4 text-emerald-600" />
                          <span>My Student Profile</span>
                        </Link>
                      )}

                      <Link
                        href="/login"
                        onClick={() => setShowAccountMenu(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                      >
                        <LogIn className="w-4 h-4 text-slate-500" />
                        <span>Switch Account</span>
                      </Link>
                    </div>

                    <div className="pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 text-xs font-bold transition-all cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="group inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:border-emerald-400 hover:bg-emerald-50/70 text-slate-800 hover:text-emerald-800 text-xs sm:text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.03] hover:shadow-md hover:shadow-emerald-900/10 whitespace-nowrap"
                >
                  <LogIn className="w-4 h-4 text-emerald-600 group-hover:scale-110 transition-transform duration-200" />
                  <span>Sign In</span>
                </Link>
                <Link
                  href="/signup"
                  className="group inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs sm:text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.03] hover:shadow-md hover:shadow-emerald-900/10 whitespace-nowrap"
                >
                  <UserPlus className="w-4 h-4 text-emerald-700 group-hover:scale-110 transition-transform duration-200" />
                  <span>Sign Up</span>
                </Link>
              </div>
            )}

            {/* Reset Demo Data (Only when Staff/Director or available utility) */}
            {isStaffOrAdmin && (
              <button
                type="button"
                onClick={handleResetData}
                title="Reset Demo Data"
                className="p-2.5 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-emerald-800 hover:border-emerald-300 hover:bg-emerald-50/70 transition-all duration-200 hover:-translate-y-0.5 hover:scale-105 hover:shadow-sm cursor-pointer shadow-2xs"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}

            {/* Notifications Bell (Authenticated users) */}
            {isAuthenticated && (
              <div ref={notifContainerRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowNotifs(!showNotifs);
                    if (!showNotifs) markAllNotificationsAsRead();
                  }}
                  aria-label="Notifications"
                  className="relative p-2.5 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-emerald-800 hover:border-emerald-300 hover:bg-emerald-50/70 transition-all duration-200 hover:-translate-y-0.5 hover:scale-105 hover:shadow-sm cursor-pointer shadow-2xs"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-mono font-bold flex items-center justify-center ring-2 ring-white">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {showNotifs && (
                  <div className="absolute right-0 mt-2.5 w-80 sm:w-96 rounded-2xl bg-white border border-slate-200 shadow-2xl shadow-slate-900/15 p-4 z-50 space-y-3">
                    <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                      <span className="text-xs font-mono font-bold uppercase text-emerald-800 flex items-center gap-1.5">
                        <Bell className="w-3.5 h-3.5 text-emerald-600" />
                        Operations Feed
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          markAllNotificationsAsRead();
                          refreshState();
                        }}
                        className="text-xs font-mono text-slate-500 hover:text-slate-900 cursor-pointer"
                      >
                        Mark read
                      </button>
                    </div>
                    <div className="max-h-64 overflow-y-auto space-y-2 divide-y divide-slate-100">
                      {notifications.length === 0 ? (
                        <p className="py-6 text-center text-xs text-slate-400 font-mono">
                          No notifications yet.
                        </p>
                      ) : (
                        notifications.map((n) => (
                          <div key={n.id} className="pt-2.5 first:pt-0 text-xs space-y-0.5">
                            <div className="font-semibold text-slate-900">{n.title}</div>
                            <div className="text-slate-600 text-[11px]">{n.message}</div>
                            <div className="text-[10px] text-slate-400 font-mono">
                              {new Date(n.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Primary Action Button */}
            <Link
              href={
                isAuthenticated && isStudent
                  ? '/student/report'
                  : '/login?role=student&next=/student/report'
              }
              className="btn-primary text-xs sm:text-sm px-4 py-2.5 whitespace-nowrap"
            >
              <span>Report Issue</span>
              <ArrowRight className="w-4 h-4 btn-arrow" />
            </Link>
          </div>
        </div>

        {/* ROW 2: Spacious Full-Width Navigation Pill Bar (All Options Always Visible & Larger) */}
        <div className="border-t border-slate-100 bg-slate-50/75">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-4">
            <nav
              aria-label="Primary Navigation"
              className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-slate-200/60 border border-slate-200/90 overflow-x-auto max-w-full"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`group relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.03] ${
                      item.isActive
                        ? 'bg-white text-emerald-800 shadow-sm ring-1 ring-emerald-300/80'
                        : 'text-slate-600 hover:bg-white hover:text-emerald-800 hover:shadow-md hover:shadow-emerald-900/10 hover:ring-1 hover:ring-emerald-300/80'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                        item.isActive
                          ? 'text-emerald-600'
                          : 'text-slate-400 group-hover:text-emerald-600'
                      }`}
                    />
                    <span>{item.label}</span>
                    {item.locked && (
                      <Lock className="w-3 h-3 text-slate-400 group-hover:text-emerald-600 shrink-0" />
                    )}
                    {item.badge !== undefined && (
                      <span
                        className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-full transition-colors ${
                          item.isActive
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-white text-slate-700 border border-slate-200/70 group-hover:bg-emerald-100 group-hover:text-emerald-800 group-hover:border-emerald-200'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                    <span
                      className={`pointer-events-none absolute inset-x-3 bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-transform duration-200 origin-center ${
                        item.isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                      }`}
                    />
                  </Link>
                );
              })}
            </nav>

            {/* Right Auth / SLA Status Pill */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200/80 text-xs font-mono text-slate-600 shrink-0 shadow-2xs">
              <span
                className={`w-2 h-2 rounded-full ${
                  isAuthenticated ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'
                }`}
              />
              <span>{isAuthenticated ? `Session: ${roleBadgeLabel}` : 'Guest Mode'}</span>
              <span className="text-slate-300">•</span>
              <span className="text-emerald-700 font-bold">94.2% SLA</span>
            </div>
          </div>
        </div>

        {/* Inline Toast Banner */}
        {toastMessage && (
          <div className="border-t border-emerald-200 bg-emerald-50/95 px-4 py-2 text-xs text-emerald-900 flex items-center justify-center gap-2 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}
      </header>

      {/* Face Recognition Modal Dialog */}
      <FaceRecognitionModal
        isOpen={isFaceModalOpen}
        initialName={user?.name || ''}
        initialStudentId={user?.id || ''}
        onClose={() => setIsFaceModalOpen(false)}
        onVerified={handleBiometricVerified}
      />
    </>
  );
}
