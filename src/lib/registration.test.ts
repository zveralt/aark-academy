import { describe, expect, it } from 'vitest';
import { isAdmissionQualificationId, validateInquiry } from '../../lib/inquiries/schema';
import { draftFromParams, emptyDraft, isReady, normalizeWhatsApp, splitName, toInquiry, toLmsAccount, validate, type RegisterDraft } from './registration';

const filled: RegisterDraft = {
  ...emptyDraft(),
  who: 'parent',
  name: 'Ayesha Khan',
  email: 'parent@example.com',
  username: 'ayesha.khan',
  password: 'correct-horse-9',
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

describe('Learn360 account', () => {
  it('requires a valid username and a password of 8+ characters', () => {
    expect(validate({ ...filled, username: 'a b' }, ['username']).username).toBeTruthy();
    expect(validate({ ...filled, username: 'ab' }, ['username']).username).toBeTruthy();
    expect(validate({ ...filled, password: 'short' }, ['password']).password).toBeTruthy();
    expect(validate(filled, ['username', 'password'])).toEqual({});
  });

  it('splits names and builds the register payload', () => {
    expect(splitName('Ayesha Noor Khan')).toEqual({ firstName: 'Ayesha Noor', lastName: 'Khan' });
    expect(splitName('Ayesha')).toEqual({ firstName: 'Ayesha', lastName: 'Ayesha' });
    expect(toLmsAccount(filled)).toEqual({
      firstName: 'Ayesha',
      lastName: 'Khan',
      username: 'ayesha.khan',
      email: 'parent@example.com',
      mobile: '03001234567',
      password: 'correct-horse-9',
      city: 'Karachi',
    });
  });

  it('tells admissions the username but never the password', () => {
    const payload = toInquiry(filled);
    expect(payload.message).toContain('Learn360 username: ayesha.khan.');
    const parsed = validateInquiry(payload);
    expect(parsed.ok && parsed.value.source).toBe('website_signup');
    expect(parsed.ok && parsed.value.lmsUsername).toBe('ayesha.khan');
    const contact = validateInquiry({ name: 'Sam Ali', email: 'sam@example.com', topic: 'general', message: 'A question about the timetable please.', source: 'nonsense' });
    expect(contact.ok && contact.value.source).toBe('website_form');
    expect(JSON.stringify(payload)).not.toContain('correct-horse-9');
  });
});
