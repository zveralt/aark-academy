/**
 * "This week's classes" (homepage #fees). Clicking a batch pre-fills the #register form
 * with its level, mode, subject and batch label.
 *
 * HONESTY: never invent a timetable, campus or seat count.
 * TODO: add the real published batches to `batches`. While it is empty the card shows
 * "Timings to be announced". A batch missing days/start/end is hidden.
 * `sampleBatches` is used ONLY in development, under a visible "Sample" banner.
 */
import type { LevelId, ModeId } from './registration';

export type DayId = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type Batch = {
  id: string;
  level: LevelId;
  mode: ModeId;
  /** Must match a subject in registration.subjects so the form can tick it. */
  subject: string;
  /** Optional display name, e.g. "Evening batch". Defaults to the subject. */
  name?: string;
  days: DayId[];
  /** 24-hour "HH:MM", Pakistan time. */
  start: string | null;
  end: string | null;
  /** Campus name for on-campus batches; online batches show "Zoom" unless set. */
  location?: string;
  /** Only when admissions has published it. Never estimate. */
  seatsLeft?: number;
};

export const batches: Batch[] = [
  // TODO: e.g. { id: 'ol-maths-mw-17', level: 'o-level', mode: 'online', subject: 'Mathematics', days: ['mon', 'wed'], start: '17:00', end: '18:30' },
];

/** TODO: Aark's admissions WhatsApp number in international format without "+" (e.g. "923001234567"). Empty = link to the contact page. */
export const WHATSAPP_NUMBER = '';

export const timetableCopy = {
  title: 'This week’s classes',
  hint: 'Tap a class to pick that batch in the form ↓',
  otherTiming: 'Contact us for another timing',
  otherTimingFallbackHref: '/contact?topic=admissions',
  emptyDay: 'No classes on this day.',
};

/** DEV ONLY — illustrative batches for reviewing the interaction. Not a real timetable. */
export const sampleBatches: Batch[] = [
  { id: 's1', level: 'o-level', mode: 'online', subject: 'Mathematics', days: ['mon', 'wed'], start: '17:00', end: '18:30' },
  { id: 's2', level: 'o-level', mode: 'online', subject: 'Physics', days: ['tue', 'thu'], start: '18:00', end: '19:30' },
  { id: 's3', level: 'o-level', mode: 'campus', subject: 'Chemistry', days: ['sat'], start: '15:00', end: '17:00', location: 'Sample campus' },
  { id: 's4', level: 'igcse', mode: 'online', subject: 'Mathematics', days: ['tue', 'fri'], start: '16:30', end: '18:00' },
  { id: 's5', level: 'as', mode: 'online', subject: 'Mathematics', days: ['mon', 'thu'], start: '19:00', end: '20:30', seatsLeft: 4 },
  { id: 's6', level: 'a2', mode: 'online', subject: 'Mathematics', days: ['wed', 'sat'], start: '19:00', end: '21:00' },
  { id: 's7', level: 'igcse', mode: 'online', subject: 'Physics', days: ['mon'], start: '17:30', end: '19:00' },
];
