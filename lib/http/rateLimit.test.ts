import { afterEach, describe, expect, it, vi } from 'vitest';
import { allowRequestShared } from './rateLimit';

const original = { ...process.env };

afterEach(() => {
  process.env = { ...original };
  vi.unstubAllGlobals();
});

describe('allowRequestShared', () => {
  it('uses the Supabase aark_check_rate_limit result when configured', async () => {
    process.env.SUPABASE_URL = 'https://example.supabase.co';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-key';
    const fetchMock = vi.fn(async () => new Response(JSON.stringify([{ ok: false, remaining: 0, retry_after_sec: 30 }]), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    expect(await allowRequestShared('k1', 5, 60_000)).toBe(false);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://example.supabase.co/rest/v1/rpc/aark_check_rate_limit');
    expect(JSON.parse(String(init.body))).toEqual({ p_key: 'k1', p_limit: 5, p_window_seconds: 60 });
  });

  it('falls back to the in-memory limiter when Supabase fails', async () => {
    process.env.SUPABASE_URL = 'https://example.supabase.co';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-key';
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('down'); }));
    const key = `fallback-${Math.random()}`;
    expect(await allowRequestShared(key, 1, 60_000)).toBe(true);
    expect(await allowRequestShared(key, 1, 60_000)).toBe(false);
  });

  it('uses the in-memory limiter when Supabase is not configured', async () => {
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    expect(await allowRequestShared(`local-${Math.random()}`, 2, 60_000)).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
