import { createHmac, timingSafeEqual } from 'node:crypto';
import type { AdminSession } from './types';

export const SESSION_COOKIE = 'sm_admin_session';
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

function secret(): string {
  return process.env.ADMIN_SESSION_SECRET ?? 'scholarmatch-fallback-session-secret';
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function credentialsValid(username: string, password: string): boolean {
  const expectedUser = process.env.ADMIN_USERNAME ?? 'Aditya21057w';
  const expectedPass = process.env.ADMIN_PASSWORD ?? 'Angel21057w';
  return safeEqual(username, expectedUser) && safeEqual(password, expectedPass);
}

export function createSessionToken(username: string): string {
  const session: AdminSession = {
    username,
    expires: Date.now() + SESSION_DURATION_MS,
  };
  const payload = Buffer.from(JSON.stringify(session)).toString('base64url');
  const signature = createHmac('sha256', secret()).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

export function verifySessionToken(token?: string | null): AdminSession | null {
  if (!token) return null;
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra) return null;

  const expected = createHmac('sha256', secret()).update(payload).digest('base64url');
  if (!safeEqual(signature, expected)) return null;

  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as AdminSession;
    if (!session.username || typeof session.expires !== 'number') return null;
    if (session.expires < Date.now()) return null;
    if (session.username !== (process.env.ADMIN_USERNAME ?? 'Aditya21057w')) return null;
    return session;
  } catch {
    return null;
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: SESSION_DURATION_MS / 1000,
};
