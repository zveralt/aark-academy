import { levelSubjectFee, type FeePlan, type FeeTable, type SubjectFee } from '@/data/fees';
import type { LevelId, ModeId, PlanId } from '@/data/registration';
import { batchLabel, type ValidBatch } from './timetable';

export type { PlanId };

const num = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

/** "PKR 12,000", or null when the amount isn't published. */
export const formatPKR = (n: number | null | undefined) => (typeof n === 'number' && n > 0 ? `PKR ${num.format(n)}` : null);

/** Full-session total from monthly × months less the discount; null unless every number is known. */
export function sessionTotal(plan: FeePlan | undefined): number | null {
  if (!plan?.monthly || !plan.sessionMonths || plan.sessionDiscountPercent == null) return null;
  const pct = Math.min(Math.max(plan.sessionDiscountPercent, 0), 100);
  return Math.round(plan.monthly * plan.sessionMonths * (1 - pct / 100));
}

/** % saved by paying for the session vs paying monthly, computed from the totals; null when there is no real saving. */
export function savingPercent(plan: FeePlan | undefined): number | null {
  const total = sessionTotal(plan);
  if (total === null || !plan?.monthly || !plan.sessionMonths) return null;
  const full = plan.monthly * plan.sessionMonths;
  const pct = Math.round(((full - total) / full) * 100);
  return pct > 0 ? pct : null;
}

/** "Rs 5,000" or "Rs 10,000–15,000", as admissions publishes per-subject fees. */
export const formatRsRange = (min: number, max?: number) => `Rs ${num.format(min)}${max && max > min ? `–${num.format(max)}` : ''}`;

export const hasAnyFee =(table: FeeTable) =>
  Object.values(table).some((modes) => Object.values(modes).some((p) => Boolean(p?.monthly)));

/** Homepage link that pre-fills the #register form. */
export function registerHref(p: { level: LevelId; mode: ModeId; plan?: PlanId; subject?: string; batch?: string }) {
  const q = new URLSearchParams({ level: p.level, mode: p.mode });
  if (p.plan) q.set('plan', p.plan);
  if (p.subject) q.set('subjects', p.subject);
  if (p.batch) q.set('batch', p.batch);
  return `/?${q.toString()}#register`;
}

/** Homepage link that pre-fills the #register form from a batch. */
export const batchHref = (b: ValidBatch) =>
  registerHref({ level: b.level, mode: b.mode, subject: b.subject, batch: batchLabel(b) });

/**
 * Worked example under a fee card, computed from the data (never typed as text), e.g.
 * "3 O Level subjects = Rs 18,000 / month + Rs 3,000 once".
 * One flat per-subject fee: three subjects. Several fees (O2): the fixed-price subjects added up.
 */
export function feeExample(levelName: string, fees: SubjectFee[] | undefined, registration: number) {
  if (!fees?.length) return null;
  let label: string;
  let monthly: number;
  if (fees.length === 1 && !fees[0].max) {
    const n = 3;
    label = `${n} ${levelName} subjects`;
    monthly = n * fees[0].min;
  } else {
    const fixed = fees.filter((f) => !f.max || f.max === f.min);
    if (!fixed.length) return null;
    label = fixed.flatMap((f) => f.subjects).join(' + ');
    monthly = fixed.reduce((sum, f) => sum + f.min * Math.max(1, f.subjects.length), 0);
  }
  return { label, monthly, registration, text: `${label} = ${formatRsRange(monthly)} / month + ${formatRsRange(registration)} once` };
}

/** Monthly per-subject price for an LMS course card or page, by qualification. */
export function coursePriceLabel(qualification: string) {
  if (qualification === 'o-level' || qualification === 'igcse') return `${formatRsRange(levelSubjectFee.oLevel)} per subject / month`;
  if (qualification === 'a-level') return `${formatRsRange(levelSubjectFee.aLevel)} per subject / month`;
  return 'To be announced';
}
