import { readEnv } from '../env';
import { LmsError, lmsFetch } from './client';

/**
 * Server-only Learn360 administrator access for the admin-only calls (create user, enrol).
 * Uses LEARN360_ADMIN_TOKEN if set; otherwise logs in with LEARN360_ADMIN_USERNAME and
 * LEARN360_ADMIN_PASSWORD and keeps the token in memory until shortly before it expires.
 */
let cached: { token: string; expiresAt: number } | null = null;
let pending: Promise<string> | null = null;

const REFRESH_MARGIN_MS = 10 * 60_000;
const FALLBACK_LIFETIME_MS = 60 * 60_000;

export function hasAdminAccess() {
  return Boolean(readEnv('LEARN360_ADMIN_TOKEN') || (readEnv('LEARN360_ADMIN_USERNAME') && readEnv('LEARN360_ADMIN_PASSWORD')));
}

function tokenExpiry(token: string) {
  try {
    const part = token.split('.')[1];
    if (!part) return 0;
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const claims = JSON.parse(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='))) as { exp?: unknown };
    return typeof claims.exp === 'number' ? claims.exp * 1000 : 0;
  } catch {
    return 0;
  }
}

async function login() {
  const username = readEnv('LEARN360_ADMIN_USERNAME');
  const password = readEnv('LEARN360_ADMIN_PASSWORD');
  if (!username || !password) throw new LmsError('Learn360 administrator access is not configured.', 503);
  const result = await lmsFetch('/user/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Platform: 'DESKTOP_WEB' },
    body: JSON.stringify({ username, password }),
  });
  const payload = (result.body as { payload?: { token?: unknown } } | null)?.payload;
  const token = typeof payload?.token === 'string' ? payload.token : '';
  if (result.status !== 200 || !token) {
    console.info(`Learn360 admin login failed ${result.status}`);
    throw new LmsError('Learn360 administrator sign-in failed.', 502);
  }
  cached = { token, expiresAt: tokenExpiry(token) || Date.now() + FALLBACK_LIFETIME_MS };
  return token;
}

async function adminToken(forceRefresh = false) {
  const fixed = readEnv('LEARN360_ADMIN_TOKEN');
  if (fixed && !forceRefresh) return fixed;
  if (!forceRefresh && cached && cached.expiresAt - REFRESH_MARGIN_MS > Date.now()) return cached.token;
  if (!pending) pending = login().finally(() => { pending = null; });
  return pending;
}

/** lmsFetch with an administrator Bearer token. Signs in again once if Learn360 rejects the token. */
export async function adminFetch(path: string, init: RequestInit = {}) {
  const send = async (token: string) => {
    const headers = new Headers(init.headers);
    headers.set('Authorization', `Bearer ${token}`);
    return lmsFetch(path, { ...init, headers });
  };
  const result = await send(await adminToken());
  if (result.status !== 401) return result;
  cached = null;
  if (!readEnv('LEARN360_ADMIN_USERNAME') || !readEnv('LEARN360_ADMIN_PASSWORD')) return result;
  return send(await adminToken(true));
}
