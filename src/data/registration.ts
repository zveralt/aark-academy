/**
 * Registration form + admission pass copy and options (homepage #register).
 * Submissions go to the existing /api/inquiries endpoint as an "admissions" enquiry.
 */

export type Choice<T extends string = string> = { id: T; label: string };

export type LevelId = 'o-level' | 'igcse' | 'as' | 'a2';
/** Must match `admissionSessions` ids in lib/inquiries/schema.ts. */
export type SessionId = 'mj-2027' | 'on-2027' | 'undecided';
export type ModeId = 'online' | 'campus';
export type PlanId = 'monthly' | 'session';

export const registration = {
  eyebrow: 'Register',
  title: 'Claim your',
  titleAccent: 'admission pass.',
  lede: 'Tell us who’s joining and what you want to study. Your pass fills in as you go — send it and our admissions team takes it from there.',
  privacyNote: 'We only use your number to arrange classes.',
  successTitle: 'Your pass is with our admissions team.',
  successBody: 'Thank you — we’ll be in touch on the WhatsApp number you shared to arrange your first class.',

  who: [
    { id: 'student', label: 'I’m the student' },
    { id: 'parent', label: 'I’m a parent or guardian' },
  ] satisfies Choice[],

  /** `api` is the level id the inquiries endpoint accepts. */
  levels: [
    { id: 'o-level', label: 'O Level', api: 'o-level' },
    { id: 'igcse', label: 'IGCSE', api: 'igcse' },
    { id: 'as', label: 'AS Level', api: 'a-level' },
    { id: 'a2', label: 'A2 Level', api: 'a-level' },
  ] satisfies (Choice<LevelId> & { api: string })[],

  subjects: [
    'Mathematics',
    'Additional Mathematics',
    'Physics',
    'Chemistry',
    'Biology',
    'Computer Science',
    'Economics',
    'Accounting',
    'Business Studies',
    'English',
    'Urdu',
    'Islamiyat',
    'Pakistan Studies',
    'Sociology',
  ],

  sessions: [
    { id: 'mj-2027', label: 'May/Jun 2027' },
    { id: 'on-2027', label: 'Oct/Nov 2027' },
    { id: 'undecided', label: 'Not decided yet' },
  ] satisfies Choice<SessionId>[],

  /** Preferences only — not a timetable. Real batch times live in src/data/timetable (phase 5). */
  timings: [
    { id: 'morning', label: 'Morning' },
    { id: 'afternoon', label: 'Afternoon' },
    { id: 'evening', label: 'Evening' },
    { id: 'weekend', label: 'Weekends' },
  ] satisfies Choice[],

  /** Fee plan chosen on the pricing card (homepage #fees). */
  plans: [
    { id: 'monthly', label: 'Monthly' },
    { id: 'session', label: 'Full session (upfront)' },
  ] satisfies Choice<PlanId>[],

  /**
   * TODO: confirm whether Aark offers on-campus classes. Disabled options are not shown;
   * with a single enabled mode the form shows it as fixed instead of asking.
   */
  modes: [
    { id: 'online', label: 'Online (live classes)', enabled: true },
    { id: 'campus', label: 'On campus', enabled: false },
  ] satisfies (Choice<ModeId> & { enabled: boolean })[],
};
