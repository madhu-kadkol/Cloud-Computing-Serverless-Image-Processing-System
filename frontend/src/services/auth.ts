import { AuthUser } from '../types';

const AUTH_STORAGE_KEY = 'cloudoptix_auth_user_session';

export const DEMO_USERS: Record<string, AuthUser> = {
  architect: {
    id: 'usr-arch-001',
    name: 'Sarah Connor',
    email: 'sarah.connor@cloudoptix.io',
    role: 'Cloud Architect',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    token: 'jwt-sigv4-sim-arch-token-98124',
  },
  devops: {
    id: 'usr-dev-002',
    name: 'Alex Rivera',
    email: 'alex.rivera@cloudoptix.io',
    role: 'DevOps Engineer',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    token: 'jwt-sigv4-sim-dev-token-44129',
  },
  guest: {
    id: 'usr-guest-003',
    name: 'Guest Reviewer',
    email: 'guest@serverless.dev',
    role: 'Demo Guest',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
    token: 'jwt-sigv4-sim-guest-token-11029',
  },
};

export function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse auth user:', e);
  }
  return null;
}

export function saveStoredUser(user: AuthUser | null): void {
  try {
    if (user) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  } catch (e) {
    console.error('Failed to save auth session:', e);
  }
}

export async function loginWithEmail(email: string, _pass: string): Promise<AuthUser> {
  // Simulate network latency (250ms)
  await new Promise((r) => setTimeout(r, 400));
  
  const foundDemo = Object.values(DEMO_USERS).find(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );
  if (foundDemo) {
    saveStoredUser(foundDemo);
    return foundDemo;
  }

  // Create session for custom email
  const nameFromEmail = email.split('@')[0].replace(/[._-]/g, ' ');
  const capitalized = nameFromEmail
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  const customUser: AuthUser = {
    id: `usr-${Date.now()}`,
    name: capitalized || 'Cloud Engineer',
    email,
    role: 'Cloud Architect',
    avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(capitalized || email)}&backgroundColor=0071E3`,
    token: `jwt-sigv4-sim-user-${Date.now()}`,
  };

  saveStoredUser(customUser);
  return customUser;
}

export async function loginWithPreset(presetKey: 'architect' | 'devops' | 'guest'): Promise<AuthUser> {
  await new Promise((r) => setTimeout(r, 250));
  const user = DEMO_USERS[presetKey] || DEMO_USERS.architect;
  saveStoredUser(user);
  return user;
}

export async function signUpWithEmail(name: string, email: string, _pass: string): Promise<AuthUser> {
  await new Promise((r) => setTimeout(r, 450));
  const newUser: AuthUser = {
    id: `usr-${Date.now()}`,
    name,
    email,
    role: 'Cloud Architect',
    avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=0071E3`,
    token: `jwt-sigv4-sim-signup-${Date.now()}`,
  };
  saveStoredUser(newUser);
  return newUser;
}

export function logout(): void {
  saveStoredUser(null);
}
