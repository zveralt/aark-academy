import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { PricingCard } from '@/components/fees/PricingCard';
import { focusRing } from '@/components/fees/styles';
import { TimetableCard } from '@/components/fees/TimetableCard';
import { Reveal } from '@/components/ui/Reveal';
import { fees, feesCopy as copy, included, levelFacts, sampleFees, sampleLevelFacts } from '@/data/fees';
import { registration, type ModeId } from '@/data/registration';
import { batches, sampleBatches } from '@/data/timetable';
import { hasAnyFee } from '@/lib/fees';

export function FeesTimetable() {
  const uid = useId();
  const dev = import.meta.env.DEV;
  // Client review link: `?demo=1` shows the sample fees/timetable on the live site too (always under the banner below).
  // Normal visitors never see invented figures. This section renders client-side only, so reading the URL is safe.
  const demo = dev || (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('demo') === '1');
  // Real data always wins; samples only fill gaps, under a banner.
  const sampleFeesShown = demo && !hasAnyFee(fees);
  const sampleBatchesShown = demo && batches.length === 0;
  const table = sampleFeesShown ? sampleFees : fees;
  const facts = sampleFeesShown ? sampleLevelFacts : levelFacts;
  const allBatches = sampleBatchesShown ? sampleBatches : batches;
  const includedItems = included.filter((i) => i.enabled).map((i) => i.label);
  const campusUnconfirmed = !registration.modes.find((m) => m.id === 'campus')?.enabled;

  const levels = registration.levels;
  const [levelIndex, setLevelIndex] = useState(0);
  const [mode, setMode] = useState<ModeId>('online');
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const level = levels[levelIndex];
  // "On campus" only appears when the level has campus fee data (and, outside dev, campus is confirmed).
  const levelModes = (['online', 'campus'] as ModeId[]).filter(
    (m) => table[level.id]?.[m] && (m === 'online' || demo || !campusUnconfirmed),
  );
  const activeMode: ModeId = levelModes.includes(mode) ? mode : levelModes[0] ?? 'online';

  function selectLevel(i: number, focus = false) {
    setLevelIndex(i);
    if (focus) tabRefs.current[i]?.focus();
  }
  function onTabKey(e: KeyboardEvent<HTMLDivElement>) {
    const last = levels.length - 1;
    const map: Record<string, number> = {
      ArrowRight: levelIndex === last ? 0 : levelIndex + 1,
      ArrowLeft: levelIndex === 0 ? last : levelIndex - 1,
      Home: 0,
      End: last,
    };
    if (e.key in map) {
      e.preventDefault();
      selectLevel(map[e.key], true);
    }
  }

  const tabId = (i: number) => `${uid}-tab-${i}`;
  const panelId = `${uid}-panel`;

  return (
    <section id="fees" aria-labelledby={`${uid}-heading`} className="section-y border-y border-charcoal-900/10 bg-white/55 dark:border-white/[0.06] dark:bg-charcoal-800/25">
      <div className="container-x">
        {!dev && (sampleFeesShown || sampleBatchesShown) && (
          <p className="mb-8 rounded-xl border border-dashed border-crimson/50 bg-crimson/[0.06] px-4 py-3 text-[0.875rem] text-charcoal-800 dark:text-charcoal-100">
            <strong>Sample figures for review:</strong> the fees, class details and timetable below are illustrative
            placeholders to show the layout, not final prices or timings.
          </p>
        )}
        {dev && (sampleFeesShown || sampleBatchesShown || campusUnconfirmed) && (
          <p className="mb-8 rounded-xl border border-dashed border-crimson/50 bg-crimson/[0.06] px-4 py-3 text-[0.875rem] text-charcoal-800 dark:text-charcoal-100">
            <strong>Development preview:</strong>{' '}
            {[
              sampleFeesShown && 'fees and level facts are sample figures',
              sampleBatchesShown && 'batches are a sample timetable',
              campusUnconfirmed && 'on-campus mode is unconfirmed',
            ]
              .filter(Boolean)
              .join('; ')}
            . On the live site this only appears with <code>?demo=1</code>; everyone else sees “{copy.feeTba}” until <code>src/data/fees.ts</code> and{' '}
            <code>src/data/timetable.ts</code> are filled in.
          </p>
        )}

        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">{copy.eyebrow}</span>
            <h2 id={`${uid}-heading`} className="h-section mt-6">
              {copy.title} <span className="accent-serif text-crimson">{copy.titleAccent}</span>
            </h2>
          </Reveal>

          <div className="-mx-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0 lg:shrink-0">
            <div
              role="tablist"
              aria-label="Level"
              onKeyDown={onTabKey}
              className="inline-flex gap-1 rounded-full border border-charcoal-900/10 bg-white/70 p-1 backdrop-blur dark:border-white/10 dark:bg-charcoal-800/50"
            >
              {levels.map((l, i) => (
                <button
                  key={l.id}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  id={tabId(i)}
                  role="tab"
                  type="button"
                  aria-selected={i === levelIndex}
                  aria-controls={panelId}
                  tabIndex={i === levelIndex ? 0 : -1}
                  onClick={() => selectLevel(i)}
                  className={`min-h-11 shrink-0 whitespace-nowrap rounded-full px-5 text-[0.9375rem] font-semibold transition-colors ${focusRing} ${
                    i === levelIndex
                      ? 'bg-crimson-600 text-white'
                      : 'text-charcoal-700 hover:bg-charcoal-900/[0.05] hover:text-charcoal-900 dark:text-charcoal-200 dark:hover:bg-white/[0.06] dark:hover:text-white'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div id={panelId} role="tabpanel" aria-labelledby={tabId(levelIndex)} className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          <div key={level.id} className="syl-in lg:col-span-5">
            <PricingCard
              levelId={level.id}
              levelLabel={level.label}
              modes={levelModes}
              mode={activeMode}
              onModeChange={setMode}
              plan={table[level.id]?.[activeMode]}
              facts={facts[level.id]}
              included={includedItems}
            />
          </div>

          <div className="lg:col-span-7">
            <TimetableCard levelId={level.id} mode={activeMode} batches={allBatches} />
          </div>
        </div>
      </div>
    </section>
  );
}
