import { readEnv } from '../env';

export type LmsConfig = {
  baseUrl: string;
  authToken: string;
  timeoutMs: number;
};

export class LmsError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
    this.name = 'LmsError';
  }
}

export const lmsCapabilities = [
  {
    capability: 'Getting Started',
    state: 'verified',
    detail: 'Base URL LEARN360_API_BASE_URL. Shared AuthToken header on every request. Student Authorization: Bearer from login.',
  },
  {
    capability: 'POST /user/login',
    state: 'verified',
    detail: 'AuthToken required. Body username+password. Student headers Platform=DESKTOP_WEB and optional DeviceToken. Error 107 incorrect credentials.',
  },
  {
    capability: 'POST /user (Create User)',
    state: 'admin-required',
    detail: 'Documented as Admin-only. Server signs in with LEARN360_ADMIN_USERNAME/PASSWORD (or uses LEARN360_ADMIN_TOKEN) and sends the admin Bearer. Duplicate accounts return error 116.',
  },
  {
    capability: 'GET /category',
    state: 'verified',
    detail: 'Returns qualifications/categories. Live payload includes id and title.',
  },
  {
    capability: 'GET /productvariant/{id?}',
    state: 'verified',
    detail: 'Returns courses (product) and batches (productVariant). Optional filters productId, categoryId, productTitle.',
  },
  {
    capability: 'POST /v2/productvariant/user (Enrol)',
    state: 'admin-required',
    detail: 'Documented as Admin-only. Not called by the website: staff enrol students in Learn360 after fees are confirmed.',
  },
  {
    capability: 'Public portal handoff',
    state: 'implemented',
    detail: 'Everyone signs in on Learn360 /account/login (same tab); Learn360 cannot accept a login from another site. Lesson content, progress, assessments stay on Learn360.',
  },
] as const;

/**
 * Server-only Learn360 configuration.
 * The shared AuthToken is read from the environment and must never be sent to the browser.
 * No request path is called from here until that path is confirmed in current API documentation.
 */
export function getLmsConfig(): LmsConfig | null {
  const baseUrl = readEnv('LEARN360_API_BASE_URL');
  const authToken = readEnv('LEARN360_AUTH_TOKEN');
  if (!baseUrl || !authToken) return null;
  let parsed: URL;
  try {
    parsed = new URL(baseUrl);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:') return null;
  return { baseUrl: parsed.origin, authToken, timeoutMs: 8000 };
}

export async function lmsFetch(path: string, init: RequestInit = {}) {
  const config = getLmsConfig();
  if (!config) throw new LmsError('Learn360 is not configured.', 503);
  if (!path.startsWith('/')) throw new LmsError('Learn360 paths must be absolute.', 400);
  const headers = new Headers(init.headers);
  headers.set('AuthToken', config.authToken);
  headers.set('Accept', 'application/json');
  const method = init.method ?? 'GET';
  try {
    const response = await fetch(`${config.baseUrl}${path}`, {
      ...init,
      headers,
      signal: AbortSignal.timeout(config.timeoutMs),
    });
    const body = (await response.json().catch(() => null)) as unknown;
    console.info(`Learn360 ${method} ${path} ${response.status}`);
    return { status: response.status, body };
  } catch (error) {
    if (error instanceof LmsError) throw error;
    console.info(`Learn360 ${method} ${path} timeout`);
    throw new LmsError('Learn360 did not respond.', 504);
  }
}

export async function lmsRequest(path: string, init: RequestInit = {}) {
  const config = getLmsConfig();
  if (!config) throw new Error('Learn360 is not configured.');
  if (!path.startsWith('/')) throw new Error('Learn360 paths must be absolute.');

  const headers = new Headers(init.headers);
  headers.set('AuthToken', config.authToken);
  headers.set('Accept', 'application/json');
  const method = init.method ?? 'GET';

  try {
    const response = await fetch(`${config.baseUrl}${path}`, {
      ...init,
      headers,
      signal: AbortSignal.timeout(config.timeoutMs),
    });
    console.info(`Learn360 ${method} ${path} ${response.status}`);
    if (!response.ok) throw new LmsError('Learn360 returned an error.', response.status);
    return response;
  } catch (error) {
    if (error instanceof LmsError) throw error;
    console.info(`Learn360 ${method} ${path} timeout`);
    throw new LmsError('Learn360 did not respond.', 504);
  }
}
