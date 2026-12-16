/**
 * "This week's classes" (homepage #fees). Clicking a class pre-fills the #register form
 * with its level, mode, subject and batch label.
 *
 * Classes are listed per group (O2, O3, AS Level, A2 Level; see data/groups). Every class is ONE
 * meeting on ONE day: a subject that meets on several days has one entry per day.
 *
 * HONESTY: never invent a timetable, campus or seat count. A group with no classes shows
 * "Timetable coming soon"; add its real classes here when they are published.
 */
import type { GroupId } from './groups';
import { TAG_SAMPLES, USE_SAMPLES, demoBatchStarts } from './demoContent';
import type { LevelId, ModeId } from './registration';

export type DayId = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type ClassSlot = {
  /** Must match a subject in registration.subjects so the form can tick it. */
  subject: string;
  /** Optional display name when it differs from the form's subject, e.g. "Accounts". */
  name?: string;
  day: DayId;
  /** 24-hour "HH:MM", Pakistan time. */
  start: string;
  end: string;
  /** Campus name for on-campus classes; online classes show "Zoom" unless set. */
  location?: string;
  /** Only when admissions has published it. Never estimate. */
  seatsLeft?: number;
};

/** What the timetable card draws for one group. */
export type SubLevel = {
  id: string;
  /** Group label, e.g. "O2"; sent to the form as part of the batch name. */
  label: string;
  /** Level the registration form is pre-filled with. */
  level: LevelId;
  mode: ModeId;
  classes: ClassSlot[];
};

/** Online classes per group (see data/groups). An empty list shows "Timetable coming soon". */
export const timetable: Record<GroupId, ClassSlot[]> = {
  o2: [
    { subject: 'Pakistan Studies', day: 'tue', start: '18:30', end: '19:45' },
    { subject: 'Pakistan Studies', day: 'thu', start: '18:30', end: '19:45' },
    { subject: 'Urdu', day: 'fri', start: '19:00', end: '20:00' },
    { subject: 'Urdu', day: 'sat', start: '18:00', end: '19:00' },
    { subject: 'Islamiyat', day: 'sat', start: '20:45', end: '23:00' },
    { subject: 'Islamiyat', day: 'sun', start: '20:45', end: '23:00' },
  ],
  o3: [
    { subject: 'Biology', day: 'mon', start: '10:45', end: '11:45' },
    { subject: 'Mathematics', name: 'Math', day: 'mon', start: '21:00', end: '22:00' },
    { subject: 'Biology', day: 'tue', start: '10:45', end: '11:45' },
    { subject: 'Chemistry', day: 'tue', start: '20:00', end: '21:00' },
    { subject: 'Biology', day: 'wed', start: '10:45', end: '11:45' },
    { subject: 'Mathematics', name: 'Math', day: 'wed', start: '22:00', end: '23:00' },
    { subject: 'Biology', day: 'thu', start: '10:45', end: '11:45' },
    { subject: 'Chemistry', day: 'thu', start: '20:00', end: '21:00' },
    { subject: 'Biology', day: 'fri', start: '10:45', end: '11:45' },
    { subject: 'Accounting', name: 'Accounts', day: 'fri', start: '18:00', end: '19:00' },
    { subject: 'Business Studies', day: 'fri', start: '20:00', end: '21:00' },
    { subject: 'Accounting', name: 'Accounts', day: 'sat', start: '18:00', end: '19:00' },
    { subject: 'Physics', day: 'sat', start: '20:00', end: '21:00' },
    { subject: 'Business Studies', day: 'sat', start: '20:00', end: '21:00' },
    { subject: 'Mathematics', name: 'Math', day: 'sat', start: '21:00', end: '22:00' },
    { subject: 'Physics', day: 'sun', start: '20:00', end: '21:00' },
  ],
  // TODO: add the published AS and A2 classes; until then the card shows "Timetable coming soon".
  as: [],
  a2: [],
};

export type BatchStart = {
  /** ISO date "2027-01-12" once admissions publish it. */
  date: string | null;
  /** Only when admissions has published it. Never estimate. */
  seatsLeft: number | null;
  /** True while the owner still has to fill this in: renders the PLACEHOLDER style. */
  placeholder?: boolean;
  /** Invented sample date: rendered with a visible "Sample" tag. */
  sample?: boolean;
};

/** Next batch start per group (timetable card and hero). TODO(owner): fill date and seats, drop `placeholder`. */
export const batchStarts: Record<GroupId, BatchStart> = {
  o2: { date: null, seatsLeft: null, placeholder: true },
  o3: { date: null, seatsLeft: null, placeholder: true },
  as: { date: null, seatsLeft: null, placeholder: true },
  a2: { date: null, seatsLeft: null, placeholder: true },
};

// Sample dates (tagged "Sample" on the live site) until admissions publish real ones; see demoContent.ts.
if (USE_SAMPLES) {
  for (const [id, demo] of Object.entries(demoBatchStarts)) batchStarts[id as GroupId] = { ...demo, placeholder: false, sample: TAG_SAMPLES };
}

/** "12 Jan" from "2027-01-12". */
export function formatBatchDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export { WHATSAPP_NUMBER } from './contact';

export const timetableCopy = {
  title: 'This week’s classes',
  hint: 'Tap a class to pick that batch in the form ↓',
  otherTiming: 'Contact us for another timing',
  otherTimingFallbackHref: '/contact?topic=admissions',
  emptyDay: 'No classes on this day.',
  comingSoonTitle: 'Timetable coming soon',
  comingSoonBody: 'Class times for this level will be published here shortly. Register your interest and we’ll share them with you first.',
};
