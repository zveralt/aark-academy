import { describe, expect, it } from 'vitest';
import { lmsCapabilities } from './client';

describe('Learn360 capability contract', () => {
  it('documents admin-only create user and enrol operations', () => {
    const createUser = lmsCapabilities.find((item) => item.capability.includes('Create User'));
    const enrol = lmsCapabilities.find((item) => item.capability.includes('Enrol'));
    expect(createUser?.state).toBe('admin-required');
    expect(enrol?.state).toBe('admin-required');
  });

  it('keeps login and catalog as verified documented routes', () => {
    expect(lmsCapabilities.some((item) => item.capability.includes('POST /user/login'))).toBe(true);
    expect(lmsCapabilities.some((item) => item.capability.includes('GET /category'))).toBe(true);
    expect(lmsCapabilities.some((item) => item.capability.includes('GET /productvariant'))).toBe(true);
  });
});
