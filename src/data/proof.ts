/**
 * Proof row in the homepage hero.
 *
 * HONESTY: only verified figures. Every entry with `placeholder: true` renders in the PLACEHOLDER
 * style until the owner fills in the real value. Keep `source` as an internal note of where the
 * number comes from (e.g. "Learn360 enrolments, Jun 2026") so it can be audited.
 */
import { TAG_SAMPLES, USE_SAMPLES, demoProofStats } from './demoContent';
export type ProofStat = {
  id: string;
  value: string;
  label: string;
  /** Internal note only — not rendered. */
  source: string;
  /** True until the owner fills in a verified value. */
  placeholder?: boolean;
  /** Invented sample value: rendered with a visible "Sample" tag. */
  sample?: boolean;
};

const placeholderStats: ProofStat[] = [
  // TODO(owner): number of A* / A grades in May/June 2026, from the results sheet.
  { id: 'grades', value: '[ ## ]', label: 'A* / A grades · May/June 2026', source: 'TODO', placeholder: true },
  // TODO(owner): students taught, and the year counting starts from.
  { id: 'students', value: '[ ## ]', label: 'Students taught since [year]', source: 'TODO', placeholder: true },
  // TODO(owner): combined (or typical) years of teaching of the senior faculty.
  { id: 'years', value: '[ ## ]', label: 'Years of the senior faculty', source: 'TODO', placeholder: true },
];

/** Sample values (tagged "Sample" on the live site) until real ones are added; see demoContent.ts. */
export const proofStats: ProofStat[] = USE_SAMPLES
  ? demoProofStats.map((s) => ({ ...s, sample: TAG_SAMPLES }))
  : placeholderStats;
