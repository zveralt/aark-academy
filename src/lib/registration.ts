import { registration, type LevelId, type ModeId, type PlanId, type SessionId } from '@/data/registration';

export type RegisterDraft = {
  who: string;
  name: string;
  email: string;
  /** Learn360 login. */
  username: string;
  /** Learn360 password. Never persisted. */
  password: string;
  /** Local part after +92, as typed. */
  whatsapp: string;
  level: LevelId | '';
  subjects: string[];
  session: SessionId | '';
  timing: string;
  mode: ModeId | '';
  /** Optional batch picked from the timetable (phase 5). */
  batch: string;
  /** Optional fee plan picked on the pricing card. */
  plan: PlanId | '';
};

export type FieldKey = keyof RegisterDraft;
export type Errors = Partial<Record<FieldKey, string>>;

export const enabledModes = registration.modes.filter((m) => m.enabled);

export const emptyDraft = (): RegisterDraft => ({
  who: '',
  name: '',
  email: '',
  username: '',
  password: '',
  whatsapp: '',
  level: '',
  subjects: [],
  session: '',
  timing: '',
  // With only one mode offered there is nothing to ask.
  mode: enabledModes.length === 1 ? enabledModes[0].id : '',
  batch: '',
  plan: '',
});

/** Returns the 10-digit mobile number after +92 (e.g. "3001234567"), or '' if invalid. */
export function normalizeWhatsApp(raw: string) {
  let digits = raw.replace(/[\s\-().]/g, '');
  if (digits.startsWith('+92')) digits = digits.slice(3);
  else if (digits.startsWith('0092')) digits = digits.slice(4);
  else if (digits.startsWith('92') && digits.length === 12) digits = digits.slice(2);
  else if (digits.startsWith('0')) digits = digits.slice(1);
  return /^3\d{9}$/.test(digits) ? digits : '';
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME = /^[A-Za-z0-9._-]{3,40}$/;
export const PASSWORD_MIN = 8;

/** Splits the full name for Learn360, which wants first and last name separately. */
export function splitName(full: string) {
  const parts = full.trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) return { firstName: parts[0] ?? '', lastName: parts[0] ?? '' };
  return { firstName: parts.slice(0, -1).join(' '), lastName: parts[parts.length - 1] };
}

/** Body for /api/lms/register. */
export function toLmsAccount(draft: RegisterDraft) {
  return {
    ...splitName(draft.name),
    username: draft.username.trim(),
    email: draft.email.trim(),
    mobile: `0${normalizeWhatsApp(draft.whatsapp)}`,
    password: draft.password,
    city: 'Karachi',
  };
}

/** Fields validated on each step (index 0–2). Step 3 is review. */
export const STEP_FIELDS: FieldKey[][] = [
  ['who', 'name', 'email', 'whatsapp', 'username', 'password'],
  ['level', 'subjects', 'session'],
  ['timing', 'mode'],
];

export function validate(draft: RegisterDraft, fields: FieldKey[]): Errors {
  const e: Errors = {};
  for (const f of fields) {
    if (f === 'who' && !draft.who) e.who = 'Choose who is joining.';
    if (f === 'name' && draft.name.trim().length < 2) e.name = 'Enter the student’s full name.';
    if (f === 'email' && !EMAIL.test(draft.email.trim())) e.email = 'Enter a valid email address, e.g. name@example.com.';
    if (f === 'username' && !USERNAME.test(draft.username.trim()))
      e.username = 'Choose a username of 3–40 letters, numbers, dots, dashes or underscores.';
    if (f === 'password' && draft.password.length < PASSWORD_MIN)
      e.password = `Choose a password of at least ${PASSWORD_MIN} characters.`;
    if (f === 'whatsapp' && !normalizeWhatsApp(draft.whatsapp))
      e.whatsapp = 'Enter a Pakistani mobile number, e.g. 300 1234567.';
    if (f === 'level' && !draft.level) e.level = 'Choose a level.';
    if (f === 'subjects' && draft.subjects.length === 0) e.subjects = 'Choose at least one subject.';
    if (f === 'session' && !draft.session) e.session = 'Choose your target exam session.';
    if (f === 'timing' && !draft.timing) e.timing = 'Choose a preferred time.';
    if (f === 'mode' && !draft.mode) e.mode = 'Choose how you’d like to study.';
  }
  return e;
}

export const isReady = (draft: RegisterDraft) => Object.keys(validate(draft, STEP_FIELDS.flat())).length === 0;

const LEVEL_ALIASES: Record<string, LevelId> = {
  'o-level': 'o-level',
  olevel: 'o-level',
  igcse: 'igcse',
  as: 'as',
  'as-level': 'as',
  a2: 'a2',
  'a-level': 'as',
  'as-a-level': 'as',
};
const SESSION_ALIASES: Record<string, SessionId> = {
  'mj-2027': 'mj-2027',
  mj2027: 'mj-2027',
  'on-2027': 'on-2027',
  on2027: 'on-2027',
  undecided: 'undecided',
  other: 'undecided',
};

/** Pre-fill from ?level=&subjects=&session=&mode=&batch= (quiz, timetable and other CTAs). */
export function draftFromParams(params: URLSearchParams): Partial<RegisterDraft> {
  const out: Partial<RegisterDraft> = {};
  const who = registration.who.find((w) => w.id === params.get('who'));
  if (who) out.who = who.id;
  const level = LEVEL_ALIASES[(params.get('level') || '').toLowerCase()];
  if (level) out.level = level;
  const subjects = (params.get('subjects') || '')
    .split(',')
    .map((s) => registration.subjects.find((x) => x.toLowerCase() === s.trim().toLowerCase()))
    .filter((s): s is string => Boolean(s));
  if (subjects.length) out.subjects = [...new Set(subjects)];
  const session = SESSION_ALIASES[(params.get('session') || '').toLowerCase()];
  if (session) out.session = session;
  const mode = enabledModes.find((m) => m.id === params.get('mode'));
  if (mode) out.mode = mode.id;
  const batch = (params.get('batch') || '').trim().slice(0, 80);
  if (batch) out.batch = batch;
  const plan = registration.plans.find((x) => x.id === params.get('plan'));
  if (plan) out.plan = plan.id;
  return out;
}

export const labelOf = (list: readonly { id: string; label: string }[], id: string) =>
  list.find((x) => x.id === id)?.label ?? '';

/** Payload for the existing /api/inquiries endpoint (structured admissions enquiry). */
export function toInquiry(draft: RegisterDraft) {
  const level = registration.levels.find((l) => l.id === draft.level);
  const lines = [
    'Website registration: Learn360 account created, please confirm fees and enrol.',
    draft.username.trim() ? `Learn360 username: ${draft.username.trim()}.` : '',
    `Joining as: ${labelOf(registration.who, draft.who)}.`,
    `Level: ${level?.label ?? ''}.`,
    `Subjects: ${draft.subjects.join(', ')}.`,
    `Target session: ${labelOf(registration.sessions, draft.session)}.`,
    `Preferred time: ${labelOf(registration.timings, draft.timing)}.`,
    `Mode: ${labelOf(registration.modes, draft.mode)}.`,
    draft.batch ? `Requested batch: ${draft.batch}.` : '',
    draft.plan ? `Fee plan: ${labelOf(registration.plans, draft.plan)}.` : '',
  ];
  return {
    topic: 'admissions',
    name: draft.name.trim(),
    email: draft.email.trim(),
    phone: `+92${normalizeWhatsApp(draft.whatsapp)}`,
    qualification: level?.api ?? '',
    // Same as the admissions modal: the endpoint checks `program` against listed programmes/levels.
    program: level?.api ?? '',
    session: draft.session,
    subject: draft.subjects.join(', ').slice(0, 80),
    message: lines.filter(Boolean).join(' '),
    source: 'website_signup',
    lmsUsername: draft.username.trim(),
  };
}
