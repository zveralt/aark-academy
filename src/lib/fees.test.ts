import { describe, expect, it } from 'vitest';
import { fees } from '@/data/fees';
import { batchHref, formatPKR, hasAnyFee, registerHref, savingPercent, sessionTotal } from './fees';
import { draftFromParams } from './registration';
import { hourBounds, layoutDay, timeRange, validBatches } from './timetable';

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
  it('batch links pre-fill the register form', () => {
    const [b] = validBatches([{ id: 'x', level: 'igcse', mode: 'online', subject: 'Physics', days: ['fri', 'tue'], start: '16:30', end: '18:00' }]);
    const href = batchHref(b);
    const params = new URLSearchParams(href.slice(href.indexOf('?') + 1, href.indexOf('#')));
    expect(draftFromParams(params)).toMatchObject({ level: 'igcse', mode: 'online', subjects: ['Physics'], batch: 'Physics · Tue & Fri · 4:30–6:00 pm' });
  });
});

describe('timetable', () => {
  it('hides batches without complete timing data', () => {
    expect(validBatches([{ id: 'x', level: 'as', mode: 'online', subject: 'Mathematics', days: ['mon'], start: null, end: '18:00' }])).toHaveLength(0);
    expect(validBatches([{ id: 'y', level: 'as', mode: 'online', subject: 'Mathematics', days: [], start: '17:00', end: '18:00' }])).toHaveLength(0);
  });
  it('formats ranges and derives the axis from the data', () => {
    expect(timeRange(11 * 60, 12 * 60 + 30)).toBe('11:00 am–12:30 pm');
    const list = validBatches([{ id: 'z', level: 'as', mode: 'online', subject: 'Mathematics', days: ['mon'], start: '15:30', end: '18:15' }]);
    expect(hourBounds(list)).toEqual({ from: 15, to: 19 });
    expect(hourBounds([])).toEqual({ from: 14, to: 21 });
  });
  it('puts overlapping batches in separate lanes', () => {
    const list = validBatches([
      { id: 'a', level: 'as', mode: 'online', subject: 'Mathematics', days: ['mon'], start: '17:00', end: '18:30' },
      { id: 'b', level: 'a2', mode: 'online', subject: 'Mathematics', days: ['mon'], start: '18:00', end: '19:00' },
    ]);
    expect(layoutDay(list).lanes).toBe(2);
  });
});
