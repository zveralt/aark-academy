import type { ReactNode } from 'react';

/** The small "PLACEHOLDER" chip: marks content the owner still has to fill (see `placeholder: true` in src/data). */
export function PlaceholderChip({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full bg-crimson-600 px-2 py-0.5 text-[0.625rem] font-bold uppercase leading-none tracking-[0.14em] text-white ${className}`}
    >
      Placeholder
    </span>
  );
}

/** The small "SAMPLE" tag: marks invented sample content shown on the live site (see `sample: true`). */
export function SampleChip({ className = '' }: { className?: string }) {
  return (
    <span
      title="Sample content: not a real result or review yet"
      className={`inline-flex items-center rounded-full border border-current px-1.5 py-0.5 text-[0.5625rem] font-bold uppercase leading-none tracking-[0.14em] text-charcoal-500 dark:text-charcoal-300 ${className}`}
    >
      Sample
    </span>
  );
}

/** Dashed crimson box plus the chip, around placeholder content. `inline` for text inside a sentence. */
export function Placeholder({ children, inline = false, className = '' }: { children: ReactNode; inline?: boolean; className?: string }) {
  if (inline) {
    return (
      <span className={`inline-flex flex-wrap items-center gap-1.5 rounded-md border border-dashed border-crimson-600/70 px-1.5 py-0.5 ${className}`}>
        {children}
        <PlaceholderChip />
      </span>
    );
  }
  return (
    <div className={`relative rounded-2xl border-2 border-dashed border-crimson-600/70 ${className}`}>
      <PlaceholderChip className="absolute -top-2.5 right-3" />
      {children}
    </div>
  );
}
