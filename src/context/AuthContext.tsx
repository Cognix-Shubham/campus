'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserRole } from '@/lib/types';
import { AuthUser } from '@/lib/auth/types';

interface AuthContextType {
  user: AuthUser | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (
    email: string,
    password: string,
    expectedRole?: UserRole
  ) => Promise<{ success: boolean; user?: AuthUser; error?: string }>;
  signup: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ success: boolean; user?: AuthUser; error?: string }>;
  logout: () => Promise<void>;
  isDemoMode: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load strict authenticated session from HttpOnly cookie on mount
  useEffect(() => {
    async function checkSession() {
      try {
        const res = await fetch('/api/auth/me', { cache: 'no-store' });
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      } catch (err) {
        console.warn('Session check error', err);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    checkSession();
  }, []);

  const login = async (email: string, password: string, expectedRole?: UserRole) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, expectedRole }),
      });

      const data = await res.json();
      if (!res.ok || data.error || !data.user) {
        setIsLoading(false);
        return { success: false, error: data.error || 'Authentication failed.' };
      }

      setUser(data.user);
      window.dispatchEvent(new Event('campusconnect_role_change'));
      setIsLoading(false);
      return { success: true, user: data.user as AuthUser };
    } catch (err: any) {
      setIsLoading(false);
      return { success: false, error: err?.message || 'Network error during login.' };
    }
  };

  const signup = async (name: string, email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();
      if (!res.ok || data.error || !data.user) {
        setIsLoading(false);
        return { success: false, error: data.error || 'Registration failed.' };
      }

      setUser(data.user);
      window.dispatchEvent(new Event('campusconnect_role_change'));
      setIsLoading(false);
      return { success: true, user: data.user as AuthUser };
    } catch (err: any) {
      setIsLoading(false);
      return { success: false, error: err?.message || 'Network error during registration.' };
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {}
    setUser(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('campusconnect_active_role');
      window.dispatchEvent(new Event('campusconnect_role_change'));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role ?? null,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        signup,
        logout,
        isDemoMode: false,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
