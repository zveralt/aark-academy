import type { FeePlan, FeeTable } from '@/data/fees';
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
