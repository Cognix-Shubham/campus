'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/lib/types';
import { Lock, LogIn, ShieldAlert, ArrowRight, UserPlus } from 'lucide-react';

interface RouteGuardProps {
  allowedRoles: UserRole[];
  portalName: string;
  children: React.ReactNode;
}

export default function RouteGuard({
  allowedRoles,
  portalName,
  children,
}: RouteGuardProps) {
  const { user, role, isAuthenticated, isLoading } = useAuth();
  const pathname = usePathname();

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 px-4">
        <div className="w-9 h-9 rounded-full border-2 border-emerald-600 border-t-transparent animate-spin" />
        <p className="text-xs font-mono text-slate-500">Verifying authenticated session...</p>
      </div>
    );
  }

  const preferredRole = allowedRoles[0];
  const loginHref = `/login?role=${preferredRole}&next=${encodeURIComponent(pathname || '/')}`;

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full paper-surface rounded-3xl p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto text-emerald-700">
            <Lock className="w-7 h-7" />
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-700">
              Authentication Required
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Sign in to access {portalName}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              This workspace is protected by role-based access control. Please sign in with an authorized account to continue.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-2">
            <Link href={loginHref} className="btn-primary text-xs sm:text-sm">
              <LogIn className="w-4 h-4" />
              <span>Sign In</span>
              <ArrowRight className="w-4 h-4 btn-arrow" />
            </Link>
            {preferredRole === 'student' && (
              <Link href="/signup" className="btn-secondary text-xs sm:text-sm">
                <UserPlus className="w-4 h-4 text-emerald-700" />
                <span>Create Account</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!role || !allowedRoles.includes(role)) {
    const currentRoleLabel =
      role === 'admin' ? 'Director' : role === 'staff' ? 'Staff' : 'Student';
    const fallbackHref = role === 'student' ? '/student' : '/staff';
    const fallbackLabel = role === 'student' ? 'Go to Student Portal' : 'Go to Staff Command';

    return (
      <div className="min-h-[65vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full paper-surface rounded-3xl p-8 text-center space-y-5 border-rose-200/80">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto text-rose-600">
            <ShieldAlert className="w-7 h-7" />
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-rose-600">
              Access Restricted
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              {portalName} Locked
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              You are currently signed in as <strong>{user.name}</strong> ({currentRoleLabel}). Please sign in with an authorized{' '}
              <strong>{allowedRoles.map((r) => (r === 'admin' ? 'Director' : r)).join(' / ')}</strong> account to open this area.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-2">
            <Link href={fallbackHref} className="btn-secondary text-xs sm:text-sm">
              <span>{fallbackLabel}</span>
            </Link>
            <Link href={loginHref} className="btn-primary text-xs sm:text-sm">
              <LogIn className="w-4 h-4" />
              <span>Switch Account</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
