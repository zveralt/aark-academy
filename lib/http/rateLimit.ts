import { readEnv } from '../env';
import { allowRequest } from './guard';

/**
 * Rate limit shared across server instances, stored in Supabase (aark_rate_limit_buckets via
 * aark_check_rate_limit, same design as the Veritas backend). Falls back to the per-instance
 * in-memory limiter when Supabase is not configured or does not answer.
 */
export async function allowRequestShared(key: string, limit: number, windowMs: number): Promise<boolean> {
  const url = readEnv('SUPABASE_URL');
  const serviceKey = readEnv('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !serviceKey) return allowRequest(key, limit, windowMs);
  try {
    const response = await fetch(`${url.replace(/\/$/, '')}/rest/v1/rpc/aark_check_rate_limit`, {
      method: 'POST',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        p_key: key.slice(0, 200),
        p_limit: limit,
        p_window_seconds: Math.max(1, Math.round(windowMs / 1000)),
      }),
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) return allowRequest(key, limit, windowMs);
    const rows = (await response.json()) as { ok?: unknown }[] | { ok?: unknown };
    const row = Array.isArray(rows) ? rows[0] : rows;
    return typeof row?.ok === 'boolean' ? row.ok : allowRequest(key, limit, windowMs);
  } catch {
    return allowRequest(key, limit, windowMs);
  }
}
