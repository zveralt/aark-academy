/**
 * Fees (homepage #fees). All amounts in PKR.
 *
 * HONESTY: never invent amounts, discounts or features.
 * - `monthly: null` renders "Fee to be announced".
 * - Full-session total = monthly × sessionMonths × (1 − sessionDiscountPercent / 100), computed in lib/fees.
 *   The "save X%" chip is computed from that total — never typed in as text.
 * - A level with no `campus` entry hides the "On campus" toggle for that level.
 * - `sampleFees` is shown on the site while real fees are missing, always under a visible
 *   "Sample figures for review" banner. Filling `fees` replaces it.
 */
import type { GroupId } from './groups';
import type { LevelId, ModeId } from './registration';

export type FeePlan = {
  monthly: number | null;
  /** How many months the full session covers. */
  sessionMonths: number | null;
  /** Discount for paying the full session upfront (0–100). null = no full-session option published. */
  sessionDiscountPercent: number | null;
};

export type LevelFacts = {
  classesPerWeek: number | null;
  /** Length of one class in minutes. */
  classMinutes: number | null;
  /** Papers or syllabus code covered, e.g. "Mathematics 4024 · Papers 1 & 2". */
  covers: string | null;
};

export type FeeTable = Record<LevelId, Partial<Record<ModeId, FeePlan>>>;

const tba: FeePlan = { monthly: null, sessionMonths: null, sessionDiscountPercent: null };

/** TODO: fill with the real published fees. Add a `campus` entry only for levels taught on campus. */
export const fees: FeeTable = {
  'o-level': { online: tba }, // TODO
  igcse: { online: tba }, // TODO
  as: { online: tba }, // TODO
  a2: { online: tba }, // TODO
};

/** A published per-subject fee: one amount, or a min–max range. */
export type SubjectFee = {
  /** Display names, as on the timetable. */
  subjects: string[];
  min: number;
  max?: number;
};

/**
 * Groups priced per subject (see data/groups). These replace the monthly plan on the fees card.
 * TODO: confirm with admissions what period these cover (per month, per session…); the card
 * says "per subject" only until it is known.
 */
export const subjectFees: Partial<Record<GroupId, SubjectFee[]>> = {
  o2: [
    { subjects: ['Islamiyat'], min: 10000, max: 15000 },
    { subjects: ['Pakistan Studies'], min: 5000 },
    { subjects: ['Urdu'], min: 5000 },
  ],
  // From Aark's March 2026 flyer: O Level PKR 6,000 and A Level PKR 9,000 per subject.
  o3: [{ subjects: ['Math', 'Physics', 'Chemistry', 'Biology', 'Accounts', 'Business Studies'], min: 6000 }],
  as: [{ subjects: [], min: 9000 }],
  a2: [{ subjects: [], min: 9000 }],
};

/** Flyer fees (March 2026), used by course pages and cards. The flyer gives no period: "per subject". */
export const flyerFees = {
  registration: 3000,
  oLevelPerSubject: 6000,
  aLevelPerSubject: 9000,
  discountNote: '10% discount for Sa’adat (Syeds) and Huffaz-ul-Quran. Discounted packages for multiple subjects.',
};

/** TODO: confirm per level. null facts are not shown. */
export const levelFacts: Record<LevelId, LevelFacts> = {
  'o-level': { classesPerWeek: null, classMinutes: null, covers: null }, // TODO
  igcse: { classesPerWeek: null, classMinutes: null, covers: null }, // TODO
  as: { classesPerWeek: null, classMinutes: null, covers: null }, // TODO
  a2: { classesPerWeek: null, classMinutes: null, covers: null }, // TODO
};

/** What every plan includes. Only `enabled: true` items render. TODO: confirm each with admissions. */
export const included: { label: string; enabled: boolean }[] = [
  { label: 'Live classes with recordings', enabled: false }, // TODO: confirm recordings
  { label: 'Notes & course material', enabled: true }, // Student Portal (stated elsewhere on the site)
  { label: 'Past-paper practice', enabled: true }, // stated elsewhere on the site
  { label: 'Weekly tests', enabled: false }, // TODO
  { label: 'Progress reports', enabled: false }, // TODO
  { label: 'Class WhatsApp group', enabled: false }, // TODO
];

export const feesCopy = {
  eyebrow: 'Fees & timetable',
  title: 'Simple fees.',
  titleAccent: 'Clear timings.',
  feeTba: 'Fee to be announced',
  perSubject: 'per subject',
  timingsTba: 'Timings to be announced',
  customPlanLabel: 'Contact us for a custom plan',
  customPlanHref: '/contact?topic=admissions',
};

/** DEV ONLY — illustrative numbers for reviewing the layout. Not real fees. */
export const sampleFees: FeeTable = {
  'o-level': {
    online: { monthly: 6000, sessionMonths: 10, sessionDiscountPercent: 10 },
    campus: { monthly: 8000, sessionMonths: 10, sessionDiscountPercent: 10 },
  },
  igcse: { online: { monthly: 7000, sessionMonths: 10, sessionDiscountPercent: 8 } },
  as: { online: { monthly: 9000, sessionMonths: 8, sessionDiscountPercent: 12 } },
  a2: { online: { monthly: 9500, sessionMonths: null, sessionDiscountPercent: null } },
};

/** DEV ONLY — illustrative facts. Not real. */
export const sampleLevelFacts: Record<LevelId, LevelFacts> = {
  'o-level': { classesPerWeek: 3, classMinutes: 90, covers: 'Mathematics 4024 · Papers 1 & 2' },
  igcse: { classesPerWeek: 2, classMinutes: 90, covers: 'Mathematics 0580' },
  as: { classesPerWeek: 2, classMinutes: 120, covers: 'Mathematics 9709 · P1 & S1' },
  a2: { classesPerWeek: 2, classMinutes: 120, covers: null },
};
