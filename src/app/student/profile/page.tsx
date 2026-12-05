'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

export default function StudentProfilePage() {
  const { user } = useAuth();

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
      <div className="p-8 rounded-3xl paper-surface space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center text-white text-2xl font-bold shadow-md">
            {user?.name?.charAt(0) || 'S'}
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">
              {user?.name}
            </h1>
            <p className="text-xs text-slate-500 font-mono">
              Role: <strong className="uppercase text-emerald-700">{user?.role}</strong> • University ID: {user?.id || 'STU-2026-884'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-200/80 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
            <span className="text-slate-500 block mb-0.5 font-mono uppercase text-[10px]">Primary Email</span>
            <span className="font-semibold text-slate-900">{user?.email}</span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
            <span className="text-slate-500 block mb-0.5 font-mono uppercase text-[10px]">Assigned Residence</span>
            <span className="font-semibold text-slate-900">Tagore Hostel (Block C, Room 204)</span>
          </div>
        </div>

        <div className="pt-4 flex justify-between items-center text-xs">
          <Link
            href="/student"
            className="text-emerald-700 hover:underline font-semibold"
          >
            ← Back to Student Dashboard
          </Link>
          <span className="font-mono text-emerald-700 font-semibold">Account status: Active</span>
        </div>
      </div>
    </div>
  );
}
