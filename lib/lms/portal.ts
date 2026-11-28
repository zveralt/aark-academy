import { readEnv } from '../env';

export function publicPortalUrl() {
  const url = readEnv('LEARN360_PORTAL_URL');
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function handlePortal() {
  const url = publicPortalUrl();
  return new Response(JSON.stringify({ configured: Boolean(url), url }), {
    status: 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}
