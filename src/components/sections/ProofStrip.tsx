import { PlaceholderChip, SampleChip } from '@/components/ui/Placeholder';
import { proofStats } from '@/data/proof';

/**
 * Headline numbers (src/data/proof.ts), shown in the hero. Placeholder values render in the
 * PLACEHOLDER style until the owner fills them in. Compact 3-across on phones.
 */
export function ProofStrip({ className = '' }: { className?: string }) {
  return (
    <dl aria-label="Aark in numbers" className={`grid grid-cols-3 gap-2 sm:gap-4 ${className}`}>
      {proofStats.map((s) => (
        <div
          key={s.id}
          className={`relative rounded-xl bg-white/80 px-2.5 py-3 dark:bg-charcoal-800/70 sm:rounded-2xl sm:px-4 sm:py-4 ${
            s.placeholder ? 'border-2 border-dashed border-crimson-600/70' : 'border border-charcoal-900/10 dark:border-white/10'
          }`}
        >
          {s.sample && <SampleChip className="absolute right-2 top-2 sm:right-3 sm:top-3" />}
          {s.placeholder && <PlaceholderChip className="absolute -top-2 right-2 !px-1.5 !text-[0.5625rem] sm:right-3" />}
          <dd className="font-display text-[1.25rem] font-bold leading-none tracking-[-0.03em] text-charcoal-900 dark:text-white sm:text-[2rem]">
            {s.value}
          </dd>
          <dt className="mt-1.5 text-[0.6875rem] leading-snug text-charcoal-600 dark:text-charcoal-300 sm:text-[0.8125rem]">{s.label}</dt>
        </div>
      ))}
    </dl>
  );
}
