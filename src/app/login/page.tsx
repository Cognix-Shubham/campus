'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/lib/types';
import {
  Building2,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  GraduationCap,
  Shield,
  KeyRound,
} from 'lucide-react';

const ROLE_CONFIG: Record<
  UserRole,
  {
    label: string;
    subtitle: string;
    placeholder: string;
    sampleEmail: string;
    icon: React.ComponentType<{ className?: string }>;
    activeTabClass: string;
  }
> = {
  student: {
    label: 'Student',
    subtitle: 'Report issues & verify repairs',
    placeholder: 'student@campusconnect.demo',
    sampleEmail: 'student@campusconnect.demo',
    icon: GraduationCap,
    activeTabClass: 'bg-white text-emerald-800 shadow-sm ring-1 ring-emerald-300/80',
  },
  staff: {
    label: 'Staff',
    subtitle: 'Dispatch & field operations',
    placeholder: 'staff@campusconnect.demo',
    sampleEmail: 'staff@campusconnect.demo',
    icon: Shield,
    activeTabClass: 'bg-white text-sky-800 shadow-sm ring-1 ring-sky-300/80',
  },
  admin: {
    label: 'Director',
    subtitle: 'Campus Brain & governance',
    placeholder: 'admin@campusconnect.demo',
    sampleEmail: 'admin@campusconnect.demo',
    icon: ShieldCheck,
    activeTabClass: 'bg-white text-violet-800 shadow-sm ring-1 ring-violet-300/80',
  },
};

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();

  const initialRoleParam = searchParams.get('role');
  const nextParam = searchParams.get('next');

  const [selectedRole, setSelectedRole] = useState<UserRole>(
    initialRoleParam === 'staff' || initialRoleParam === 'admin' || initialRoleParam === 'student'
      ? initialRoleParam
      : 'student'
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (
      initialRoleParam === 'staff' ||
      initialRoleParam === 'admin' ||
      initialRoleParam === 'student'
    ) {
      setSelectedRole(initialRoleParam);
    }
  }, [initialRoleParam]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password.trim()) {
      setError('Please provide both university email address and password.');
      return;
    }

    setLoading(true);
    const result = await login(email, password, selectedRole);
    setLoading(false);

    if (result.success && result.user) {
      const targetRole = result.user.role;
      const defaultPath = targetRole === 'student' ? '/student' : '/staff';
      const safeNext =
        nextParam &&
        nextParam.startsWith('/') &&
        !nextParam.startsWith('//') &&
        ((targetRole === 'student' && nextParam.startsWith('/student')) ||
          ((targetRole === 'staff' || targetRole === 'admin') && nextParam.startsWith('/staff')))
          ? nextParam
          : defaultPath;

      router.push(safeNext);
    } else {
      setError(result.error || 'Authentication failed. Please verify credentials.');
    }
  };

  const activeConfig = ROLE_CONFIG[selectedRole];

  return (
    <div className="min-h-[82vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 rounded-3xl overflow-hidden border border-slate-200/90 shadow-2xl shadow-slate-900/10 bg-white">
        {/* Left Dark Studio Panel */}
        <div className="md:col-span-5 p-8 sm:p-10 bg-gradient-to-br from-slate-900 via-emerald-950 to-teal-900 text-white flex flex-col justify-between gap-8">
          <div className="space-y-6">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-emerald-300">
                <Building2 className="w-5 h-5" />
              </div>
              <span className="font-extrabold tracking-tight text-white text-base">
                CampusConnect
              </span>
            </Link>

            <div className="space-y-3 pt-4">
              <span className="inline-block text-[10px] font-mono uppercase tracking-widest text-emerald-300 font-bold">
                Role-Protected Access
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">
                One intelligent operations layer.
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
                Sign in with your verified Student, Maintenance Staff, or Directorate credentials to access your dedicated workspace.
              </p>
            </div>
          </div>

          <div className="pt-6 border-t border-white/15 space-y-2 text-[11px] text-emerald-100/80">
            <div className="flex items-center gap-2 text-emerald-300 font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>PBKDF2 + HttpOnly Cookie Session</span>
            </div>
            <p>
              Server-validated permissions prevent unauthorized access between Student and Operations Command portals.
            </p>
          </div>
        </div>

        {/* Right Authentication Form */}
        <div className="md:col-span-7 p-8 sm:p-10 space-y-6">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Sign in to CampusConnect
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              New student on campus?{' '}
              <Link href="/signup" className="text-emerald-700 font-bold hover:underline">
                Create a student account
              </Link>
            </p>
          </div>

          {/* 3-Role Portal Tabs */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
              Select Account Portal
            </label>
            <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-slate-100 border border-slate-200">
              {(['student', 'staff', 'admin'] as UserRole[]).map((r) => {
                const cfg = ROLE_CONFIG[r];
                const Icon = cfg.icon;
                const isSelected = selectedRole === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setSelectedRole(r);
                      setError(null);
                    }}
                    className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isSelected
                        ? cfg.activeTabClass
                        : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{cfg.label}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-500 font-mono">
              Portal: <strong className="text-slate-800">{activeConfig.label}</strong> — {activeConfig.subtitle}
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Credentials Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                University Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={activeConfig.placeholder}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-slate-900 text-xs sm:text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-[11px] text-slate-500 hover:text-emerald-700 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full p-2.5 pr-9 rounded-xl border border-slate-200 bg-slate-50/70 text-slate-900 text-xs sm:text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 mt-1 text-sm"
            >
              <span>{loading ? 'Authenticating...' : `Sign In as ${activeConfig.label}`}</span>
              <ArrowRight className="w-4 h-4 btn-arrow" />
            </button>
          </form>

          {/* Seeded Accounts Reference */}
          <div className="pt-4 border-t border-slate-100 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
              <span className="flex items-center gap-1.5 font-bold text-slate-700">
                <KeyRound className="w-3.5 h-3.5 text-emerald-600" />
                <span>Seeded {activeConfig.label} Account</span>
              </span>
              <span>Password: <strong className="text-slate-800">CampusOps2026!</strong></span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-[11px] font-mono text-slate-600">
              <span className="truncate">{activeConfig.sampleEmail}</span>
              <button
                type="button"
                onClick={() => {
                  setEmail(activeConfig.sampleEmail);
                  setPassword('CampusOps2026!');
                  setError(null);
                }}
                className="text-emerald-700 hover:underline font-bold shrink-0 ml-2 cursor-pointer"
              >
                Fill Credentials
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-emerald-600 border-t-transparent animate-spin" />
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
