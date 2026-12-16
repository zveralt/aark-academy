import { describe, expect, it } from 'vitest';
import { fees, subjectFees } from '@/data/fees';
import { batchHref, formatPKR, formatRsRange, hasAnyFee, registerHref, savingPercent, sessionTotal } from './fees';
import { draftFromParams } from './registration';
import { classesFor } from './timetable';

describe('fees', () => {
  it('computes the session total and saving from the data, not text', () => {
    const plan = { monthly: 6000, sessionMonths: 10, sessionDiscountPercent: 10 };
    expect(sessionTotal(plan)).toBe(54000);
    expect(savingPercent(plan)).toBe(10);
  });
  it('shows no badge when anything is missing or there is no saving', () => {
    expect(sessionTotal({ monthly: 10000, sessionMonths: 12, sessionDiscountPercent: null })).toBeNull();
    expect(savingPercent({ monthly: 10000, sessionMonths: 12, sessionDiscountPercent: 0 })).toBeNull();
    expect(savingPercent(undefined)).toBeNull();
  });
  it('register CTA passes level, mode and plan to the form', () => {
    const href = registerHref({ level: 'as', mode: 'online', plan: 'session' });
    const params = new URLSearchParams(href.slice(href.indexOf('?') + 1, href.indexOf('#')));
    expect(draftFromParams(params)).toMatchObject({ level: 'as', mode: 'online', plan: 'session' });
  });
  it('formats PKR and treats missing amounts as unpublished', () => {
    expect(formatPKR(12000)).toBe('PKR 12,000');
    expect(formatPKR(null)).toBeNull();
  });
  it('shows the O2 fees and the flyer fees for O3 (6,000) and AS/A2 (9,000)', () => {
    const show = (id: 'o2' | 'o3') => subjectFees[id]?.map((f) => `${f.subjects.join(', ')}: ${formatRsRange(f.min, f.max)}`);
    expect(show('o2')).toEqual(['Islamiyat: Rs 10,000–15,000', 'Pakistan Studies: Rs 5,000', 'Urdu: Rs 5,000']);
    expect(show('o3')).toEqual(['Math, Physics, Chemistry, Biology, Accounts, Business Studies: Rs 6,000']);
    expect(subjectFees.as).toEqual([{ subjects: [], min: 9000 }]);
    expect(subjectFees.a2).toEqual([{ subjects: [], min: 9000 }]);
  });
  it('ships with no invented fees', () => {
    expect(hasAnyFee(fees)).toBe(false);
  });
  it('class links pre-fill the register form', () => {
    const [b] = classesFor({ id: 'o3', label: 'O3', level: 'o-level', mode: 'online', classes: [{ subject: 'Physics', day: 'sat', start: '20:00', end: '21:00' }] });
    const href = batchHref(b);
    const params = new URLSearchParams(href.slice(href.indexOf('?') + 1, href.indexOf('#')));
    expect(draftFromParams(params)).toMatchObject({ level: 'o-level', mode: 'online', subjects: ['Physics'], batch: 'O3 Physics · Sat · 8:00–9:00 PM' });
  });
});
