import { proofStats } from '@/data/proof';

/** Verified headline numbers. Hidden until `src/data/proof.ts` has real values. */
export function ProofStrip() {
  if (proofStats.length === 0) return null;
  return (
    <section aria-label="Aark in numbers" className="container-x py-10 sm:py-14">
      <dl className="grid grid-cols-2 gap-6 sm:grid-cols-3">
        {proofStats.map((s) => (
          <div key={s.label} className="border-l border-crimson/40 pl-4">
            <dt className="text-sm text-charcoal-600 dark:text-charcoal-300">{s.label}</dt>
            <dd className="mt-1 font-display text-3xl font-bold tracking-[-0.03em] text-charcoal-900 dark:text-white sm:text-4xl">
              {s.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
