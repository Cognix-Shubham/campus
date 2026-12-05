'use client';

import React from 'react';
import RouteGuard from '@/components/auth/RouteGuard';

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <RouteGuard allowedRoles={['student']} portalName="Student Portal">
      {children}
    </RouteGuard>
  );
}
