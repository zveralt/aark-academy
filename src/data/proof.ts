/**
 * "Proof" strip shown under the homepage hero.
 *
 * TODO: fill in with verified figures only — the strip renders nothing while this array is empty.
 * Suggested entries: students taught, pass rate, years teaching. Keep `source` as an internal
 * note of where the number comes from (e.g. "Learn360 enrolments, Jun 2026") so it can be audited.
 *
 * Example (do NOT uncomment until the numbers are real):
 *   { value: '1,200+', label: 'Students taught', source: 'Learn360 export, 2026-06' },
 */
export type ProofStat = {
  value: string;
  label: string;
  /** Internal note only — not rendered. */
  source: string;
};

export const proofStats: ProofStat[] = [];
