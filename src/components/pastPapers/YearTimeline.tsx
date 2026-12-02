import { useRef, type KeyboardEvent } from 'react';
import { focusRing } from './shared';

type Props = { years: number[]; value: number | null; onChange: (year: number | null) => void };

/** Horizontal year scrubber (latest on the left). Radio-group pattern: arrows move + select. */
export function YearTimeline({ years, value, onChange }: Props) {
  const items: (number | null)[] = [null, ...years];
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const index = Math.max(0, items.indexOf(value));

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const last = items.length - 1;
    const next =
      e.key === 'ArrowRight' || e.key === 'ArrowDown' ? Math.min(last, index + 1)
      : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? Math.max(0, index - 1)
      : e.key === 'Home' ? 0
      : e.key === 'End' ? last
      : -1;
    if (next === -1) return;
    e.preventDefault();
    onChange(items[next]);
    refs.current[next]?.focus();
    refs.current[next]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  return (
    <div className="relative -mx-1 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {/* No gap between items: each item draws its own slice of the dashed rail inside its 24px dot row,
          so the rail is always centred on the dots (see .yt-row in index.css). */}
      <div role="radiogroup" aria-label="Year" onKeyDown={onKey} className="flex min-w-max items-start py-1">
        {items.map((y, i) => {
          const active = i === index;
          return (
            <button
              key={y ?? 'all'}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(y)}
              className={`yt-item group flex w-16 flex-col items-center gap-1 rounded-xl pb-1.5 pt-1 ${focusRing}`}
            >
              <span aria-hidden className="yt-row">
                <span className={`yt-dot ${active ? 'is-active' : ''}`} />
              </span>
              <span className={`text-[0.875rem] font-semibold tabular-nums ${active ? 'text-charcoal-900 dark:text-white' : 'text-charcoal-600 group-hover:text-charcoal-900 dark:text-charcoal-300 dark:group-hover:text-white'}`}>
                {y ?? 'All'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
