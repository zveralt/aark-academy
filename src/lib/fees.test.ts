import { describe, expect, it } from 'vitest';
import { fees } from '@/data/fees';
import { batchHref, formatPKR, hasAnyFee, registerHref, savingPercent, sessionTotal } from './fees';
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
