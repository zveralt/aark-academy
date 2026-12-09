import { Reveal } from '@/components/ui/Reveal';

const indicators = [
  { title: 'Academic Programs', sub: 'O Level, IGCSE & AS & A Level' },
  { title: 'Experienced Educators', sub: 'Subject-specialist faculty' },
  { title: 'Online Learning', sub: 'Accessible from anywhere in Pakistan' },
  { title: 'Structured Curriculum', sub: 'Clear progression for every learner' },
];

const cellBorders = [
  'sm:pl-0',
  'border-t sm:border-l sm:border-t-0',
  'border-t sm:pl-0 lg:border-l lg:border-t-0 lg:pl-8',
  'border-t sm:border-l lg:border-t-0',
];

export function TrustIndicators() {
  return (
    <section
      aria-label="Aark at a glance"
      className="border-y border-charcoal-900/10 bg-white/70 dark:border-white/[0.07] dark:bg-charcoal-800/40"
    >
      <Reveal className="container-x grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {indicators.map(({ title, sub }, i) => (
          <div
            key={title}
            data-spot
            className={`group relative border-charcoal-900/10 py-8 dark:border-white/[0.07] sm:px-8 lg:py-10 ${cellBorders[i]}`}
          >
            <p className="text-xs font-semibold tabular-nums tracking-[0.04em] text-crimson-600 dark:text-crimson-400">0{i + 1}</p>
            <p className="mt-3 font-display text-lg font-semibold tracking-[-0.02em] text-charcoal-900 dark:text-white">
              {title}
            </p>
            <p className="mt-1 text-sm text-charcoal-600 dark:text-charcoal-400">{sub}</p>
          </div>
        ))}
      </Reveal>
    </section>
  );
}
