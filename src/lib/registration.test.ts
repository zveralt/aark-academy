import { describe, expect, it } from 'vitest';
import { isAdmissionQualificationId, validateInquiry } from '../../lib/inquiries/schema';
import { draftFromParams, emptyDraft, isReady, normalizeWhatsApp, toInquiry, validate, type RegisterDraft } from './registration';

const filled: RegisterDraft = {
  ...emptyDraft(),
  who: 'parent',
  name: 'Ayesha Khan',
  email: 'parent@example.com',
  whatsapp: '0300 1234567',
  level: 'a2',
  subjects: ['Mathematics', 'Physics'],
  session: 'mj-2027',
  timing: 'evening',
  mode: 'online',
};

describe('normalizeWhatsApp', () => {
  it('accepts common Pakistani mobile formats', () => {
    for (const raw of ['3001234567', '0300 1234567', '0300-1234567', '+92 300 1234567', '923001234567', '0092 300 1234567']) {
      expect(normalizeWhatsApp(raw)).toBe('3001234567');
    }
  });
  it('rejects landlines, short numbers and junk', () => {
    for (const raw of ['', '042 1234567', '30012345', '300123456789', 'abc']) expect(normalizeWhatsApp(raw)).toBe('');
  });
});

describe('validation', () => {
  it('flags every missing field and passes a complete draft', () => {
    expect(Object.keys(validate(emptyDraft(), ['who', 'name', 'email', 'whatsapp', 'level', 'subjects', 'session', 'timing']))).toHaveLength(8);
    expect(isReady(filled)).toBe(true);
  });
});

describe('draftFromParams', () => {
  it('maps quiz/timetable params and ignores unknown values', () => {
    const d = draftFromParams(new URLSearchParams('level=as-a-level&subjects=physics,Chemistry,Nope&session=mj2027&batch=Mon/Wed 5pm'));
    expect(d).toMatchObject({ level: 'as', subjects: ['Physics', 'Chemistry'], session: 'mj-2027', batch: 'Mon/Wed 5pm' });
    expect(draftFromParams(new URLSearchParams('level=x&session=y'))).toEqual({});
    expect(draftFromParams(new URLSearchParams('who=parent')).who).toBe('parent');
  });
});

describe('toInquiry', () => {
  it('produces a payload the existing /api/inquiries validator accepts', () => {
    const payload = toInquiry(filled);
    expect(payload.phone).toBe('+923001234567');
    const parsed = validateInquiry(payload);
    expect(parsed.ok).toBe(true);
    expect(isAdmissionQualificationId(payload.program)).toBe(true);
  });
});
