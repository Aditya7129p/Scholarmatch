import type { NextRequest } from 'next/server';
import { SESSION_COOKIE, verifySessionToken } from './auth';

export function isAdminRequest(request: NextRequest): boolean {
  return Boolean(verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value));
}
