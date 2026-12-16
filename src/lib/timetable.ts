import type { LevelId, ModeId } from '@/data/registration';
import type { ClassSlot, DayId, SubLevel } from '@/data/timetable';

export const DAYS: { id: DayId; short: string; long: string }[] = [
  { id: 'mon', short: 'Mon', long: 'Monday' },
  { id: 'tue', short: 'Tue', long: 'Tuesday' },
  { id: 'wed', short: 'Wed', long: 'Wednesday' },
  { id: 'thu', short: 'Thu', long: 'Thursday' },
  { id: 'fri', short: 'Fri', long: 'Friday' },
  { id: 'sat', short: 'Sat', long: 'Saturday' },
  { id: 'sun', short: 'Sun', long: 'Sunday' },
];

const dayIndex = (d: DayId) => DAYS.findIndex((x) => x.id === d);
export const dayShort = (d: DayId) => DAYS[dayIndex(d)]?.short ?? d;

/** "17:30" → 1050 minutes, or null if malformed. */
export function toMinutes(t: string | null | undefined): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(t ?? '');
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  return h < 24 && min < 60 ? h * 60 + min : null;
}

/** One class meeting, ready to draw: timing parsed, tagged with its sub-level. */
export type ValidBatch = Omit<ClassSlot, 'start' | 'end'> & {
  id: string;
  /** Sub-level label, e.g. "O3". */
  group: string;
  level: LevelId;
  mode: ModeId;
  startMin: number;
  endMin: number;
};

/**
 * A sub-level's classes sorted by day, then start and end time. Drops entries with missing or
 * backwards timing, and exact duplicates (same subject, day and time) so nothing is drawn twice.
 */
export function classesFor(sub: SubLevel): ValidBatch[] {
  const seen = new Set<string>();
  return sub.classes
    .flatMap(({ start, end, ...c }) => {
      const startMin = toMinutes(start);
      const endMin = toMinutes(end);
      if (startMin === null || endMin === null || endMin <= startMin || dayIndex(c.day) < 0) return [];
      const id = `${sub.id}-${c.subject}-${c.day}-${start}-${end}`.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      if (seen.has(id)) return [];
      seen.add(id);
      return [{ ...c, id, group: sub.label, level: sub.level, mode: sub.mode, startMin, endMin }];
    })
    .sort(
      (a, b) =>
        dayIndex(a.day) - dayIndex(b.day) || a.startMin - b.startMin || a.endMin - b.endMin || displayName(a).localeCompare(displayName(b)),
    );
}

const clock = (mins: number) => {
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return { text: `${h % 12 || 12}:${String(m).padStart(2, '0')}`, ampm: h < 12 ? 'AM' : 'PM' };
};

/** "8:00–9:00 PM" or "11:00 AM–12:30 PM". */
export function timeRange(startMin: number, endMin: number) {
  const a = clock(startMin);
  const b = clock(endMin);
  return a.ampm === b.ampm ? `${a.text}–${b.text} ${b.ampm}` : `${a.text} ${a.ampm}–${b.text} ${b.ampm}`;
}

/** Short form for narrow grid blocks, still 12-hour with AM/PM: "8–9 PM", "8:45–11 PM", "10:45–11:45 AM". */
export function compactRange(startMin: number, endMin: number) {
  const short = (mins: number) => clock(mins).text.replace(/:00$/, '');
  const a = clock(startMin);
  const b = clock(endMin);
  return a.ampm === b.ampm ? `${short(startMin)}–${short(endMin)} ${b.ampm}` : `${short(startMin)} ${a.ampm}–${short(endMin)} ${b.ampm}`;
}

/** "2 PM" axis label. */
export const hourLabel = (h: number) => `${h % 12 || 12} ${h % 24 < 12 ? 'AM' : 'PM'}`;

/**
 * Hour ranges the grid draws. Runs of 2+ empty hours between classes are cut out (the widget
 * shows a small break instead), so a morning class doesn't stretch the grid over an empty afternoon.
 */
export function axisSegments(list: ValidBatch[]): { from: number; to: number }[] {
  if (!list.length) return [];
  const spans = list
    .map((b) => ({ from: Math.floor(b.startMin / 60), to: Math.ceil(b.endMin / 60) }))
    .sort((a, b) => a.from - b.from);
  const out = [{ ...spans[0] }];
  for (const s of spans.slice(1)) {
    const last = out[out.length - 1];
    if (s.from - last.to < 2) last.to = Math.max(last.to, s.to);
    else out.push({ ...s });
  }
  return out;
}

/** Today as a Mon-first DayId. */
export const todayId = (d = new Date()): DayId => DAYS[(d.getDay() + 6) % 7].id;

/**
 * Calendar-style side-by-side layout for one day: classes that overlap (directly or through a
 * chain) form a cluster; each gets a lane, and every class in the cluster is 1/lanes wide.
 */
export function layoutDay(list: ValidBatch[]) {
  const sorted = [...list].sort((a, b) => a.startMin - b.startMin || a.endMin - b.endMin || displayName(a).localeCompare(displayName(b)));
  const placed: { batch: ValidBatch; lane: number; lanes: number; cluster: number }[] = [];
  let cluster: typeof placed = [];
  let laneEnds: number[] = [];
  let clusterEnd = -1;
  let clusterId = -1;
  let maxLanes = 0;

  const close = () => {
    for (const p of cluster) p.lanes = laneEnds.length;
    maxLanes = Math.max(maxLanes, laneEnds.length);
  };
  for (const b of sorted) {
    if (b.startMin >= clusterEnd) {
      close();
      cluster = [];
      laneEnds = [];
      clusterId += 1;
    }
    let lane = laneEnds.findIndex((end) => end <= b.startMin);
    if (lane === -1) lane = laneEnds.push(0) - 1;
    laneEnds[lane] = b.endMin;
    clusterEnd = Math.max(clusterEnd, b.endMin);
    const p = { batch: b, lane, lanes: 1, cluster: clusterId };
    cluster.push(p);
    placed.push(p);
  }
  close();
  return { placed, lanes: Math.max(maxLanes, 1) };
}

export const displayName = (b: Pick<ValidBatch, 'name' | 'subject'>) => b.name || b.subject;

/** Batch label sent to the registration form: "O3 Physics · Sat · 8:00–9:00 PM". */
export const batchLabel = (b: ValidBatch) => `${b.group} ${displayName(b)} · ${dayShort(b.day)} · ${timeRange(b.startMin, b.endMin)}`;
