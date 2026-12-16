/**
 * Fees (homepage #fees). All amounts in PKR, and every fee is PER MONTH (source: Aark's flyer and the owner).
 *
 * HONESTY: never invent amounts, discounts or features.
 * - `monthly: null` renders "To be announced".
 * - Full-session total = monthly × sessionMonths × (1 − sessionDiscountPercent / 100), computed in lib/fees.
 *   The "save X%" chip is computed from that total — never typed in as text.
 * - A level with no `campus` entry hides the "On campus" toggle for that level.
 * - `sampleFees` / `sampleLevelFacts` are for local development only (import.meta.env.DEV); production
 *   never shows them: a missing figure reads "To be announced".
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

/** Groups priced per subject per month (see data/groups). These replace the level plan on the fees card. */
export const subjectFees: Partial<Record<GroupId, SubjectFee[]>> = {
  o2: [
    { subjects: ['Islamiyat'], min: 10000, max: 15000 },
    { subjects: ['Pakistan Studies'], min: 5000 },
    { subjects: ['Urdu'], min: 5000 },
  ],
  o3: [{ subjects: ['Math', 'Physics', 'Chemistry', 'Biology', 'Accounts', 'Business Studies'], min: 6000 }],
  // AS and A2: every subject, so no subject chips.
  as: [{ subjects: [], min: 9000 }],
  a2: [{ subjects: [], min: 9000 }],
};

/** Per-subject monthly fee by level, from the flyer. Course pages reuse these. */
export const levelSubjectFee = { oLevel: 6000, aLevel: 9000 } as const;

/** One-time registration fee (PKR). */
export const registrationFee = 3000;

/** Published discounts. */
export const discounts: { label: string; percent: number }[] = [{ label: '10% off for Syeds & Huffaz', percent: 10 }];

/** Multi-subject packages: discounted, priced on request. */
export const packagesNote = {
  label: 'Multi-subject packages: ask on WhatsApp',
  whatsappText: 'Hi Aark, I want a package price for …',
};

/** Flyer fees (March 2026), used by course pages and cards. All per subject per month. */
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
  feeTba: 'To be announced',
  perSubject: 'per subject / month',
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
