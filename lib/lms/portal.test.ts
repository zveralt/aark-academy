import { afterEach, describe, expect, it } from 'vitest';
import { handlePortal, publicPortalUrl } from './portal';

const original = { ...process.env };

afterEach(() => {
  process.env = { ...original };
});

describe('Learn360 portal handoff', () => {
  it('requires https portal urls', () => {
    process.env.LEARN360_PORTAL_URL = 'http://example.com';
    expect(publicPortalUrl()).toBeNull();
  });

  it('returns configured https portal urls', () => {
    process.env.LEARN360_PORTAL_URL = 'https://aark-academy.learn360lms.com/';
    expect(publicPortalUrl()).toBe('https://aark-academy.learn360lms.com/');
  });

  it('reports missing configuration without inventing a url', async () => {
    delete process.env.LEARN360_PORTAL_URL;
    const response = handlePortal();
    const body = await response.json();
    expect(body).toEqual({ configured: false, url: null });
  });
});
