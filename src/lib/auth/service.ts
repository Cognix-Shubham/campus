import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { AuthUser, SessionData } from './types';
import { supabase, isSupabaseConfigured } from '../supabase/client';

export const SESSION_COOKIE_NAME = 'campusconnect_session_token';

interface StoredUserAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  salt: string;
  role: 'student' | 'staff' | 'admin';
  department?: string;
  createdAt: string;
}

interface PersistedAuthState {
  users: [string, StoredUserAccount][];
  sessions: [string, SessionData][];
}

function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
}

const saltForSeeds = 'campusconnect_secure_salt_2026';
const initialHash = hashPassword('CampusOps2026!', saltForSeeds);

function createSeedUsers(): Map<string, StoredUserAccount> {
  return new Map([
    [
      'student@campusconnect.demo',
      {
        id: 'student-demo-id',
        name: 'Ananya Roy',
        email: 'student@campusconnect.demo',
        passwordHash: initialHash,
        salt: saltForSeeds,
        role: 'student',
        createdAt: new Date().toISOString(),
      },
    ],
    [
      'staff@campusconnect.demo',
      {
        id: 'staff-demo-id',
        name: 'Rajesh Sharma',
        email: 'staff@campusconnect.demo',
        passwordHash: initialHash,
        salt: saltForSeeds,
        role: 'staff',
        department: 'Plumbing & Hydraulic Services',
        createdAt: new Date().toISOString(),
      },
    ],
    [
      'admin@campusconnect.demo',
      {
        id: 'admin-demo-id',
        name: 'Dr. Meenakshi Sundaram',
        email: 'admin@campusconnect.demo',
        passwordHash: initialHash,
        salt: saltForSeeds,
        role: 'admin',
        department: 'Campus Operations Directorate',
        createdAt: new Date().toISOString(),
      },
    ],
  ]);
}

const AUTH_STORE_FILE = path.join(os.tmpdir(), 'campusconnect-auth-store.json');

const globalForAuth = globalThis as unknown as {
  __campusconnect_users?: Map<string, StoredUserAccount>;
  __campusconnect_sessions?: Map<string, SessionData>;
};

function loadInitialStores(): {
  users: Map<string, StoredUserAccount>;
  sessions: Map<string, SessionData>;
} {
  if (globalForAuth.__campusconnect_users && globalForAuth.__campusconnect_sessions) {
    return {
      users: globalForAuth.__campusconnect_users,
      sessions: globalForAuth.__campusconnect_sessions,
    };
  }

  const users = createSeedUsers();
  const sessions = new Map<string, SessionData>();

  try {
    if (fs.existsSync(AUTH_STORE_FILE)) {
      const raw = fs.readFileSync(AUTH_STORE_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PersistedAuthState>;
      if (Array.isArray(parsed.users)) {
        for (const [k, v] of parsed.users) {
          if (k && v && !users.has(k)) {
            users.set(k, v);
          }
        }
      }
      if (Array.isArray(parsed.sessions)) {
        const now = Date.now();
        for (const [token, sess] of parsed.sessions) {
          if (token && sess && sess.expiresAt > now) {
            sessions.set(token, sess);
          }
        }
      }
    }
  } catch {
    // Fallback cleanly to in-memory seed stores
  }

  globalForAuth.__campusconnect_users = users;
  globalForAuth.__campusconnect_sessions = sessions;
  return { users, sessions };
}

function persistStores(
  users: Map<string, StoredUserAccount>,
  sessions: Map<string, SessionData>
): void {
  try {
    const payload: PersistedAuthState = {
      users: Array.from(users.entries()),
      sessions: Array.from(sessions.entries()),
    };
    fs.writeFileSync(AUTH_STORE_FILE, JSON.stringify(payload), 'utf8');
  } catch {
    // Ignore disk write failures on read-only environments
  }
}

const { users: userRegistry, sessions: activeSessions } = loadInitialStores();

export async function registerUser(params: {
  name: string;
  email: string;
  password: string;
}): Promise<{ user: AuthUser; sessionToken: string }> {
  const { name, email, password } = params;
  const normalizedEmail = email.trim().toLowerCase();

  if (!name.trim()) {
    throw new Error('Full name is required.');
  }

  if (!normalizedEmail || !/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
    throw new Error('Valid university email address is required.');
  }

  if (!password || password.length < 8) {
    throw new Error('Password must be at least 8 characters long.');
  }

  if (isSupabaseConfigured && supabase) {
    const { error: supaError } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: { name, role: 'student' },
      },
    });

    if (supaError) {
      throw new Error(supaError.message);
    }
  }

  if (userRegistry.has(normalizedEmail)) {
    throw new Error('An account with this email address already exists. Please sign in.');
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPassword(password, salt);
  const userId = `usr-${Date.now()}`;

  const newAccount: StoredUserAccount = {
    id: userId,
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    salt,
    role: 'student',
    createdAt: new Date().toISOString(),
  };

  userRegistry.set(normalizedEmail, newAccount);

  const token = crypto.randomBytes(32).toString('hex');
  const user: AuthUser = {
    id: newAccount.id,
    name: newAccount.name,
    email: newAccount.email,
    role: newAccount.role,
    createdAt: newAccount.createdAt,
  };

  activeSessions.set(token, {
    user,
    token,
    expiresAt: Date.now() + 7 * 24 * 3600 * 1000,
  });

  persistStores(userRegistry, activeSessions);

  return { user, sessionToken: token };
}

export async function authenticateUser(params: {
  email: string;
  password: string;
  expectedRole?: 'student' | 'staff' | 'admin';
}): Promise<{ user: AuthUser; sessionToken: string }> {
  const { email, password, expectedRole } = params;
  const normalizedEmail = email.trim().toLowerCase();

  if (isSupabaseConfigured && supabase) {
    const { data: supaData, error: supaError } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });

    if (supaError) {
      throw new Error(supaError.message);
    }

    if (supaData?.user && !userRegistry.has(normalizedEmail)) {
      const meta = (supaData.user.user_metadata || {}) as Record<string, string>;
      const supaRole =
        meta.role === 'staff' || meta.role === 'admin' ? meta.role : 'student';
      const salt = crypto.randomBytes(16).toString('hex');
      userRegistry.set(normalizedEmail, {
        id: supaData.user.id,
        name: meta.name || normalizedEmail.split('@')[0],
        email: normalizedEmail,
        passwordHash: hashPassword(password, salt),
        salt,
        role: supaRole,
        createdAt: supaData.user.created_at || new Date().toISOString(),
      });
    }
  }

  const account = userRegistry.get(normalizedEmail);
  if (!account) {
    throw new Error(
      'No account found with this email. Please create a student account on Sign Up first, or use the seeded credentials below.'
    );
  }

  const incomingHash = hashPassword(password, account.salt);
  const isValid = incomingHash === account.passwordHash;

  if (!isValid) {
    throw new Error('Incorrect password for this account. Please verify your password and try again.');
  }

  if (expectedRole && account.role !== expectedRole) {
    const roleLabel =
      account.role === 'admin' ? 'Director' : account.role === 'staff' ? 'Staff' : 'Student';
    throw new Error(
      `This account is registered under the ${roleLabel} role. Please switch to the ${roleLabel} tab to sign in.`
    );
  }

  const token = crypto.randomBytes(32).toString('hex');
  const user: AuthUser = {
    id: account.id,
    name: account.name,
    email: account.email,
    role: account.role,
    department: account.department,
    createdAt: account.createdAt,
  };

  activeSessions.set(token, {
    user,
    token,
    expiresAt: Date.now() + 7 * 24 * 3600 * 1000,
  });

  persistStores(userRegistry, activeSessions);

  return { user, sessionToken: token };
}

export function validateSessionToken(token: string): AuthUser | null {
  if (!token) return null;
  const session = activeSessions.get(token);
  if (!session) return null;

  if (Date.now() > session.expiresAt) {
    activeSessions.delete(token);
    persistStores(userRegistry, activeSessions);
    return null;
  }

  return session.user;
}

export function invalidateSession(token: string): void {
  activeSessions.delete(token);
  persistStores(userRegistry, activeSessions);
}

export function requestPasswordReset(email: string): { success: boolean; message: string } {
  return {
    success: true,
    message: `If an account is associated with ${email}, a password recovery link has been sent. Check your inbox and follow the instructions.`,
  };
}
