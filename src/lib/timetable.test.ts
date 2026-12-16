import { describe, expect, it } from 'vitest';
import { registration } from '@/data/registration';
import { timetable, type SubLevel } from '@/data/timetable';
import { axisSegments, batchLabel, classesFor, compactRange, dayShort, displayName, layoutDay, timeRange } from './timetable';

const sub = (levelId: string, subId: string) => {
  const s = timetable.find((l) => l.id === levelId)?.subLevels.find((x) => x.id === subId);
  if (!s) throw new Error(`missing ${levelId}/${subId}`);
  return s;
};
/** "Sat 8:00–9:00 PM Physics" rows, in the order the widget draws them. */
const rows = (s: SubLevel) => classesFor(s).map((b) => `${dayShort(b.day)} ${timeRange(b.startMin, b.endMin)} ${displayName(b)}`);

describe('timetable data', () => {
  it('has O Level (O2, O3) and A Level (AS, A2) tabs', () => {
    expect(timetable.map((l) => [l.label, l.subLevels.map((s) => s.label)])).toEqual([
      ['O Level', ['O2', 'O3']],
      ['A Level', ['AS Level', 'A2 Level']],
    ]);
  });

  it('O2 matches the published schedule, sorted by day and start time', () => {
    expect(rows(sub('o-level', 'o2'))).toEqual([
      'Tue 6:30–7:45 PM Pakistan Studies',
      'Thu 6:30–7:45 PM Pakistan Studies',
      'Fri 7:00–8:00 PM Urdu',
      'Sat 6:00–7:00 PM Urdu',
      'Sat 8:45–11:00 PM Islamiyat',
      'Sun 8:45–11:00 PM Islamiyat',
    ]);
  });

  it('O3 matches the published schedule, sorted by day and start time', () => {
    expect(rows(sub('o-level', 'o3'))).toEqual([
      'Mon 10:45–11:45 AM Biology',
      'Mon 9:00–10:00 PM Math',
      'Tue 10:45–11:45 AM Biology',
      'Tue 8:00–9:00 PM Chemistry',
      'Wed 10:45–11:45 AM Biology',
      'Wed 10:00–11:00 PM Math',
      'Thu 10:45–11:45 AM Biology',
      'Thu 8:00–9:00 PM Chemistry',
      'Fri 10:45–11:45 AM Biology',
      'Fri 6:00–7:00 PM Accounts',
      'Fri 8:00–9:00 PM Business Studies',
      'Sat 6:00–7:00 PM Accounts',
      'Sat 8:00–9:00 PM Business Studies',
      'Sat 8:00–9:00 PM Physics',
      'Sat 9:00–10:00 PM Math',
      'Sun 8:00–9:00 PM Physics',
    ]);
  });

  it('A Level has no invented classes yet', () => {
    expect(classesFor(sub('a-level', 'as'))).toHaveLength(0);
    expect(classesFor(sub('a-level', 'a2'))).toHaveLength(0);
  });

  it('every class is valid, unique, and uses a subject the form can tick', () => {
    for (const level of timetable) {
      for (const s of level.subLevels) {
        const list = classesFor(s);
        expect(list).toHaveLength(s.classes.length); // nothing dropped as malformed or duplicate
        expect(new Set(list.map((b) => b.id)).size).toBe(list.length);
        for (const b of list) expect(registration.subjects).toContain(b.subject);
      }
    }
  });
});

describe('timetable helpers', () => {
  it('drops malformed and duplicate entries', () => {
    const list = classesFor({
      id: 't',
      label: 'T',
      level: 'o-level',
      mode: 'online',
      classes: [
        { subject: 'Urdu', day: 'mon', start: '19:00', end: '18:00' },
        { subject: 'Urdu', day: 'mon', start: '7pm', end: '20:00' },
        { subject: 'Urdu', day: 'tue', start: '19:00', end: '20:00' },
        { subject: 'Urdu', day: 'tue', start: '19:00', end: '20:00' },
      ],
    });
    expect(list).toHaveLength(1);
  });

  it('formats 12-hour ranges with AM/PM', () => {
    expect(timeRange(10 * 60 + 45, 11 * 60 + 45)).toBe('10:45–11:45 AM');
    expect(timeRange(11 * 60, 12 * 60 + 30)).toBe('11:00 AM–12:30 PM');
    expect(timeRange(20 * 60 + 45, 23 * 60)).toBe('8:45–11:00 PM');
    expect(compactRange(20 * 60, 21 * 60)).toBe('8–9 PM');
    expect(compactRange(20 * 60 + 45, 23 * 60)).toBe('8:45–11 PM');
    expect(compactRange(11 * 60, 12 * 60 + 30)).toBe('11 AM–12:30 PM');
  });

  it('puts overlapping classes side by side', () => {
    const sat = classesFor(sub('o-level', 'o3')).filter((b) => b.day === 'sat');
    const { placed } = layoutDay(sat);
    const at = (name: string) => placed.find((p) => displayName(p.batch) === name)!;
    // Physics and Business Studies share 8–9 PM: two lanes, each half width.
    expect(at('Physics').lanes).toBe(2);
    expect(at('Business Studies').lanes).toBe(2);
    expect(at('Physics').lane).not.toBe(at('Business Studies').lane);
    // Accounts (6–7 PM) and Math (9–10 PM, starts as they end) keep the full width.
    expect(at('Accounts').lanes).toBe(1);
    expect(at('Math').lanes).toBe(1);
  });

  it('chains of overlaps share one lane count', () => {
    const list = classesFor({
      id: 't',
      label: 'T',
      level: 'o-level',
      mode: 'online',
      classes: [
        { subject: 'Physics', day: 'sat', start: '20:00', end: '21:00' },
        { subject: 'Islamiyat', day: 'sat', start: '20:45', end: '23:00' },
        { subject: 'Mathematics', day: 'sat', start: '21:00', end: '22:00' },
      ],
    });
    const { placed, lanes } = layoutDay(list);
    expect(lanes).toBe(2);
    expect(placed.every((p) => p.lanes === 2)).toBe(true);
  });

  it('cuts long empty stretches out of the grid', () => {
    expect(axisSegments(classesFor(sub('o-level', 'o3')))).toEqual([
      { from: 10, to: 12 },
      { from: 18, to: 23 },
    ]);
    expect(axisSegments(classesFor(sub('o-level', 'o2')))).toEqual([{ from: 18, to: 23 }]);
    expect(axisSegments([])).toEqual([]);
  });

  it('labels the batch sent to the form', () => {
    const [b] = classesFor(sub('o-level', 'o2'));
    expect(batchLabel(b)).toBe('O2 Pakistan Studies · Tue · 6:30–7:45 PM');
  });
});
