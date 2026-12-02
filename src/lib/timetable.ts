import type { Batch, DayId } from '@/data/timetable';

export const DAYS: { id: DayId; short: string; long: string }[] = [
  { id: 'mon', short: 'Mon', long: 'Monday' },
  { id: 'tue', short: 'Tue', long: 'Tuesday' },
  { id: 'wed', short: 'Wed', long: 'Wednesday' },
  { id: 'thu', short: 'Thu', long: 'Thursday' },
  { id: 'fri', short: 'Fri', long: 'Friday' },
  { id: 'sat', short: 'Sat', long: 'Saturday' },
  { id: 'sun', short: 'Sun', long: 'Sunday' },
];

/** "17:30" → 1050 minutes, or null if malformed. */
export function toMinutes(t: string | null | undefined): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(t ?? '');
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  return h < 24 && min < 60 ? h * 60 + min : null;
}

export type ValidBatch = Batch & { startMin: number; endMin: number };

/** Drops batches without complete, sensible timing data. */
export const validBatches = (list: Batch[]): ValidBatch[] =>
  list.flatMap((b) => {
    const startMin = toMinutes(b.start);
    const endMin = toMinutes(b.end);
    return b.days.length && startMin !== null && endMin !== null && endMin > startMin ? [{ ...b, startMin, endMin }] : [];
  });

const clock = (mins: number) => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return { text: `${h % 12 || 12}:${String(m).padStart(2, '0')}`, ampm: h < 12 ? 'am' : 'pm' };
};

/** "5:00–6:30 pm" or "11:00 am–12:30 pm". */
export function timeRange(startMin: number, endMin: number) {
  const a = clock(startMin);
  const b = clock(endMin);
  return a.ampm === b.ampm ? `${a.text}–${b.text} ${b.ampm}` : `${a.text} ${a.ampm}–${b.text} ${b.ampm}`;
}

/** "2 pm" axis label. */
export const hourLabel = (h: number) => `${h % 12 || 12} ${h < 12 || h === 24 ? 'am' : 'pm'}`;

/** "Mon & Wed", "Tue, Thu & Sat". */
export function daysLabel(days: DayId[]) {
  const names = DAYS.filter((d) => days.includes(d.id)).map((d) => d.short);
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}` : names[0] ?? '';
}

/** Axis bounds in whole hours, from the data; 2 pm–9 pm when there is nothing to show. */
export function hourBounds(list: ValidBatch[]) {
  if (!list.length) return { from: 14, to: 21 };
  const from = Math.floor(Math.min(...list.map((b) => b.startMin)) / 60);
  const to = Math.ceil(Math.max(...list.map((b) => b.endMin)) / 60);
  return { from, to: Math.max(to, from + 1) };
}

/** Today as a Mon-first DayId. */
export const todayId = (d = new Date()): DayId => DAYS[(d.getDay() + 6) % 7].id;

/** Side-by-side lanes for overlapping batches on one day. */
export function layoutDay(list: ValidBatch[]) {
  const sorted = [...list].sort((a, b) => a.startMin - b.startMin || a.endMin - b.endMin);
  const laneEnds: number[] = [];
  const placed = sorted.map((b) => {
    let lane = laneEnds.findIndex((end) => end <= b.startMin);
    if (lane === -1) lane = laneEnds.push(0) - 1;
    laneEnds[lane] = b.endMin;
    return { batch: b, lane };
  });
  return { placed, lanes: Math.max(laneEnds.length, 1) };
}

export const batchLabel = (b: ValidBatch) => `${b.subject} · ${daysLabel(b.days)} · ${timeRange(b.startMin, b.endMin)}`;
