import { allowRequest, clientKey } from '../http/guard';
import { LmsError, lmsFetch } from './client';

const tokenCookie = 'aark_lms_token';
const deviceCookie = 'aark_lms_device';
const profileCookie = 'aark_lms_profile';
const profileKeys = ['id', 'firstName', 'lastName', 'username', 'email', 'type', 'name'] as const;

type LmsErrorBody = { error?: { errorCode?: number; message?: string } };

function clean(value: unknown, max: number) {
  if (typeof value !== 'string') return '';
  return [...value]
    .filter((char) => {
      const code = char.charCodeAt(0);
      return code > 31 && code !== 127;
    })
    .join('')
    .trim()
    .slice(0, max);
}

export function readCookie(request: Request, name: string) {
  const header = request.headers.get('cookie') ?? '';
  const part = header.split(';').map((item) => item.trim()).find((item) => item.startsWith(`${name}=`));
  if (!part) return null;
  try {
    return decodeURIComponent(part.slice(name.length + 1));
  } catch {
    return null;
  }
}

function cookie(name: string, value: string, request: Request, maxAge: number) {
  const secure = request.headers.get('x-forwarded-proto') === 'https';
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAge}`,
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

function cleared(name: string) {
  return `${name}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

function json(body: unknown, status: number, cookies: string[] = []) {
  const headers = new Headers({
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  });
  for (const item of cookies) headers.append('set-cookie', item);
  return new Response(JSON.stringify(body), { status, headers });
}

function publicProfile(payload: unknown) {
  if (!payload || typeof payload !== 'object') return {};
  const record = payload as Record<string, unknown>;
  const source = record.user && typeof record.user === 'object' ? (record.user as Record<string, unknown>) : record;
  const profile: Record<string, string> = {};
  for (const key of profileKeys) {
    const value = source[key];
    if (typeof value === 'string' && value.trim()) profile[key] = value.trim().slice(0, 120);
    else if (typeof value === 'number' && Number.isFinite(value)) profile[key] = String(value);
  }
  if (!profile.id) {
    const alt = source.userID ?? source.userId ?? record.userID ?? record.userId;
    if (typeof alt === 'string' && alt.trim()) profile.id = alt.trim().slice(0, 40);
    else if (typeof alt === 'number' && Number.isFinite(alt)) profile.id = String(alt);
  }
  return profile;
}

function readStoredProfile(request: Request) {
  const raw = readCookie(request, profileCookie);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    return publicProfile(parsed);
  } catch {
    return {};
  }
}

function loginMessage(body: unknown) {
  const code = (body as LmsErrorBody | null)?.error?.errorCode;
  if (code === 107) return 'Incorrect username or password.';
  if (code === 142) return 'This Learn360 account is deactivated.';
  if (code === 102) return 'Learn360 refused this sign-in because of a device limit on the account.';
  if (code === 149) return 'This email address is not verified in Learn360.';
  if (code === 150) return 'This phone number is not verified in Learn360.';
  return 'Learn360 refused the sign-in.';
}

function studentHeaders(request: Request) {
  const token = readCookie(request, tokenCookie);
  if (!token) return null;
  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
  const device = readCookie(request, deviceCookie);
  if (device) headers.DeviceToken = device;
  return headers;
}

export async function handleLmsSession(request: Request) {
  if (request.method === 'DELETE') {
    return json({ ok: true }, 200, [cleared(tokenCookie), cleared(deviceCookie), cleared(profileCookie)]);
  }

  if (request.method === 'GET') {
    const headers = studentHeaders(request);
    if (!headers) return json({ authenticated: false }, 200);
    // Session validity comes from the HttpOnly login cookie. /user/me is outside the
    // six documented Learn360 sections, so this portal does not call it.
    return json({ authenticated: true, profile: readStoredProfile(request), readable: true }, 200);
  }

  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
  if (!allowRequest(`lms-login:${clientKey(request)}`, 8, 10 * 60_000)) {
    return json({ error: 'Too many sign-in attempts. Please wait and try again.' }, 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'The sign-in could not be read.' }, 400);
  }
  const username = clean((body as { username?: unknown })?.username, 120);
  const password = typeof (body as { password?: unknown })?.password === 'string'
    ? (body as { password: string }).password
    : '';
  if (username.length < 2 || password.length < 1 || password.length > 200) {
    return json({ error: 'Enter your Learn360 username and password.' }, 400);
  }

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Platform: 'DESKTOP_WEB',
    };
    const device = readCookie(request, deviceCookie);
    if (device) headers.DeviceToken = device;
    const result = await lmsFetch('/user/login', {
      method: 'POST',
      headers,
      body: JSON.stringify({ username, password }),
    });
    const payload = result.body && typeof result.body === 'object'
      ? (result.body as { payload?: { token?: unknown; deviceToken?: unknown } }).payload
      : undefined;
    const token = typeof payload?.token === 'string' ? payload.token : '';
    if (result.status === 401 || result.status === 403) {
      return json({ error: loginMessage(result.body) }, result.status);
    }
    if (result.status !== 200 || !token) {
      return json({ error: loginMessage(result.body) }, 502);
    }
    const profile = publicProfile(payload);
    const cookies = [
      cookie(tokenCookie, token, request, 60 * 60 * 8),
      cookie(profileCookie, JSON.stringify(profile), request, 60 * 60 * 8),
    ];
    if (typeof payload?.deviceToken === 'string' && payload.deviceToken) {
      cookies.push(cookie(deviceCookie, payload.deviceToken, request, 60 * 60 * 8));
    }
    return json({ ok: true, profile }, 200, cookies);
  } catch (error) {
    const message = error instanceof LmsError ? error.message : 'Learn360 did not respond.';
    return json({ error: message }, error instanceof LmsError ? error.status : 504);
  }
}

function labelledItems(body: unknown) {
  const payload = body && typeof body === 'object' && 'payload' in body ? (body as { payload?: unknown }).payload : body;
  const lists: unknown[] = [];
  if (Array.isArray(payload)) lists.push(...payload);
  if (payload && typeof payload === 'object') {
    for (const value of Object.values(payload as Record<string, unknown>)) {
      if (Array.isArray(value)) lists.push(...value);
    }
  }
  return lists.flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const record = item as Record<string, unknown>;
    const title = ['title', 'name', 'courseName'].map((key) => record[key]).find((value) => typeof value === 'string');
    if (typeof title !== 'string') return [];
    const progress = ['progress', 'percentage', 'completion'].map((key) => record[key]).find((value) => typeof value === 'number');
    return [{ title, progress: typeof progress === 'number' ? progress : null }];
  }).slice(0, 20);
}

export async function handleLmsCollection(request: Request, path: '/user/dashboard' | '/productvariant/progress') {
  if (request.method !== 'GET') return json({ error: 'Method not allowed.' }, 405);
  const headers = studentHeaders(request);
  if (!headers) return json({ error: 'Sign in to Learn360 first.' }, 401);
  try {
    const result = await lmsFetch(path, { headers });
    if (result.status === 401 || result.status === 403) {
      return json({ error: 'Your Learn360 session has expired. Sign in again.' }, 401, [
        cleared(tokenCookie),
        cleared(deviceCookie),
      ]);
    }
    if (result.status !== 200) return json({ available: false }, 200);
    const items = labelledItems(result.body);
    return json({ available: items.length > 0, items }, 200);
  } catch (error) {
    const message = error instanceof LmsError ? error.message : 'Learn360 did not respond.';
    return json({ error: message }, error instanceof LmsError ? error.status : 504);
  }
}
