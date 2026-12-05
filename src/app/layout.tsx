import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import React, { Suspense } from 'react';
import { AuthProvider } from '@/context/AuthContext';
import TopBar from '@/components/navigation/TopBar';
import Link from 'next/link';
import { Building2 } from 'lucide-react';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'CampusConnect — AI Campus Operations Intelligence Platform',
  description: 'From campus complaints to intelligent action. Transforming fragmented university maintenance reports into structured, trackable workflows with Gemini AI.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col paper-canvas text-slate-900 font-sans">
        <AuthProvider>
          <Suspense fallback={<div className="h-16 border-b border-slate-200/80 bg-white/80 backdrop-blur-md" />}>
            <TopBar />
          </Suspense>
          <div className="flex-1">
            {children}
          </div>
          {/* Global Modern Footer */}
          <footer className="border-t border-slate-200/80 bg-white/80 backdrop-blur-md py-10 px-4 sm:px-6 lg:px-8 mt-16">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-slate-500">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-700 to-teal-700 flex items-center justify-center text-white font-bold text-[10px] shadow-sm">
                  CC
                </div>
                <span className="font-bold text-slate-900">CampusConnect</span>
                <span>• Intelligent Operations Layer for Campus Maintenance</span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-6 font-medium">
                <Link href="/" className="hover:text-emerald-700 transition-colors">Overview</Link>
                <Link href="/features" className="hover:text-emerald-700 transition-colors">Features</Link>
                <Link href="/how-it-works" className="hover:text-emerald-700 transition-colors">Workflow</Link>
                <Link href="/about" className="hover:text-emerald-700 transition-colors">About</Link>
                <Link href="/student" className="hover:text-emerald-700 transition-colors">Student Portal</Link>
                <Link href="/staff" className="hover:text-emerald-700 transition-colors">Staff Command</Link>
              </div>

              <div className="font-mono text-[11px] text-slate-400">
                Operational Intelligence • 2026
              </div>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
