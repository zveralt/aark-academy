import { useId, useMemo, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { feesCopy } from '@/data/fees';
import { registration, type LevelId, type ModeId } from '@/data/registration';
import { WHATSAPP_NUMBER, timetableCopy as copy, type Batch, type DayId } from '@/data/timetable';
import { batchHref } from '@/lib/fees';
import { DAYS, daysLabel, hourBounds, hourLabel, layoutDay, timeRange, todayId, validBatches, type ValidBatch } from '@/lib/timetable';
import { focusRing, glassCard } from './styles';
import { useRegisterJump } from './useRegisterJump';

/** Aark palette per level — all pass AA with white text. */
const LEVEL_COLOR: Record<LevelId, { solid: string; dot: string; bar: string }> = {
  'o-level': { solid: 'bg-crimson-600', dot: 'bg-crimson-600', bar: 'border-crimson-600' },
  igcse: { solid: 'bg-violet-600', dot: 'bg-violet-600', bar: 'border-violet-600' },
  as: { solid: 'bg-sky-700', dot: 'bg-sky-700', bar: 'border-sky-700' },
  a2: { solid: 'bg-fuchsia-700', dot: 'bg-fuchsia-700', bar: 'border-fuchsia-700' },
};

const HOUR_PX = 56;
const levelLabel = (id: LevelId) => registration.levels.find((l) => l.id === id)?.label ?? id;
const place = (b: Batch) => b.location || (b.mode === 'online' ? 'Zoom' : 'On campus');
const seats = (b: Batch) => (typeof b.seatsLeft === 'number' ? `${b.seatsLeft} seat${b.seatsLeft === 1 ? '' : 's'} left` : null);
const describe = (b: ValidBatch) =>
  [b.name || b.subject, levelLabel(b.level), daysLabel(b.days), timeRange(b.startMin, b.endMin), place(b), seats(b)].filter(Boolean).join(', ');

type Props = { levelId: LevelId; mode: ModeId; batches: Batch[] };

export function TimetableCard({ levelId, mode, batches }: Props) {
  const uid = useId();
  const jump = useRegisterJump();
  const today = useMemo(() => todayId(), []);
  const [day, setDay] = useState<DayId>(today);

  const list = useMemo(() => validBatches(batches).filter((b) => b.mode === mode), [batches, mode]);
  const { from, to } = hourBounds(list);
  const height = (to - from) * HOUR_PX;
  const legend = registration.levels.filter((l) => list.some((b) => b.level === l.id));
  const byDay = (d: DayId) => list.filter((b) => b.days.includes(d));
  const pick = (b: ValidBatch) => jump(batchHref(b));

  const contact = WHATSAPP_NUMBER ? (
    <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer" className={linkClass}>
      <MessageCircle aria-hidden className="h-4 w-4" /> {copy.otherTiming}
    </a>
  ) : (
    <Link to={copy.otherTimingFallbackHref} className={linkClass}>
      <MessageCircle aria-hidden className="h-4 w-4" /> {copy.otherTiming}
    </Link>
  );

  return (
    <div className={glassCard}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 id={`${uid}-title`} className="font-display text-xl font-semibold tracking-tight text-charcoal-900 dark:text-white">
            {copy.title}
          </h3>
          <p className="mt-1 text-[0.875rem] text-charcoal-600 dark:text-charcoal-300">
            {mode === 'online' ? 'Online' : 'On campus'} · Pakistan time
          </p>
        </div>
        {legend.length > 0 && (
          <ul aria-label="Levels" className="flex flex-wrap gap-x-4 gap-y-1.5">
            {legend.map((l) => (
              <li
                key={l.id}
                className={`inline-flex items-center gap-1.5 text-[0.8125rem] ${l.id === levelId ? 'font-semibold text-charcoal-900 dark:text-white' : 'text-charcoal-600 dark:text-charcoal-300'}`}
              >
                <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${LEVEL_COLOR[l.id].dot} ${l.id === levelId ? '' : 'opacity-50'}`} />
                {l.label}
              </li>
            ))}
          </ul>
        )}
      </div>

      {list.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-charcoal-900/15 p-6 text-[0.9375rem] text-charcoal-700 dark:border-white/15 dark:text-charcoal-200">
          {feesCopy.timingsTba}. Register your interest and we’ll share batch times with you.
        </p>
      ) : (
        <>
          {/* Desktop / tablet: weekly grid */}
          <div className="mt-6 hidden md:block">
            <div className="sr-only">
              <h4>Weekly schedule as a list</h4>
              <ul>
                {DAYS.map((d) => {
                  const items = byDay(d.id);
                  return (
                    <li key={d.id}>
                      {d.long}
                      {d.id === today ? ' (today)' : ''}: {items.length ? items.map(describe).join('; ') : 'no classes'}
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="grid grid-cols-[2.75rem_repeat(7,minmax(0,1fr))] [--tt-line:rgba(15,15,20,0.08)] dark:[--tt-line:rgba(255,255,255,0.08)]">
              <div />
              {DAYS.map((d) => (
                <div key={d.id} aria-hidden className={`rounded-t-xl pb-2 pt-1.5 text-center ${d.id === today ? 'bg-crimson-600/[0.07] dark:bg-crimson-500/[0.1]' : ''}`}>
                  <span className={`block text-[0.8125rem] font-semibold ${d.id === today ? 'text-crimson-700 dark:text-crimson-300' : 'text-charcoal-700 dark:text-charcoal-200'}`}>
                    {d.short}
                  </span>
                  {d.id === today && <span className="block text-[0.625rem] font-bold tracking-[0.14em] text-crimson-700 dark:text-crimson-300">TODAY</span>}
                </div>
              ))}

              <div aria-hidden className="relative" style={{ height }}>
                {Array.from({ length: to - from + 1 }, (_, i) => (
                  <span
                    key={i}
                    className="absolute right-2 -translate-y-1/2 text-[0.6875rem] tabular-nums text-charcoal-600 dark:text-charcoal-300"
                    style={{ top: i * HOUR_PX }}
                  >
                    {hourLabel(from + i)}
                  </span>
                ))}
              </div>

              {DAYS.map((d, dayIndex) => {
                const { placed } = layoutDay(byDay(d.id));
                return (
                  <div
                    key={d.id}
                    className={`relative border-l border-charcoal-900/[0.07] dark:border-white/[0.07] ${d.id === today ? 'rounded-b-xl bg-crimson-600/[0.07] dark:bg-crimson-500/[0.1]' : ''}`}
                    style={{
                      height,
                      backgroundImage: `repeating-linear-gradient(to bottom, var(--tt-line) 0 1px, transparent 1px ${HOUR_PX}px)`,
                    }}
                  >
                    {placed.map(({ batch: b, lane }) => {
                      const selected = b.level === levelId;
                      const top = ((b.startMin - from * 60) / 60) * HOUR_PX;
                      const style: CSSProperties = {
                        top: top + 1,
                        height: ((b.endMin - b.startMin) / 60) * HOUR_PX - 2,
                        // Overlaps cascade (like a calendar) so every block keeps readable text.
                        left: lane * 12 + 2,
                        width: `calc(100% - ${lane * 12 + 4}px)`,
                      };
                      const below = top < height / 2;
                      const align = dayIndex <= 1 ? 'left-0' : dayIndex >= 5 ? 'right-0' : 'left-1/2 -translate-x-1/2';
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => pick(b)}
                          aria-label={`${describe(b)}. Pick this batch in the registration form.`}
                          style={style}
                          className={`group absolute rounded-lg px-1.5 py-1 text-left ${selected ? 'z-10' : 'z-[1]'} transition-[transform,box-shadow] duration-200 hover:z-20 focus-visible:z-20 motion-safe:hover:-translate-y-0.5 motion-safe:focus-visible:-translate-y-0.5 ${focusRing} ${
                            selected
                              ? `${LEVEL_COLOR[b.level].solid} text-white shadow-[0_8px_20px_-10px_rgba(0,0,0,0.6)] hover:shadow-[0_14px_28px_-12px_rgba(0,0,0,0.7)]`
                              : `border-l-[3px] ${LEVEL_COLOR[b.level].bar} bg-charcoal-900/[0.05] text-charcoal-700 dark:bg-white/[0.06] dark:text-charcoal-200`
                          }`}
                        >
                          <span className="block overflow-hidden">
                            <span className="block truncate text-[0.75rem] font-semibold leading-tight">{b.name || b.subject}</span>
                            <span className="mt-0.5 block text-[0.6875rem] leading-tight opacity-90 tabular-nums">{timeRange(b.startMin, b.endMin)}</span>
                          </span>
                          {/* Tooltip (visual only — the button's label carries the same text) */}
                          <span
                            aria-hidden
                            className={`pointer-events-none absolute z-30 w-52 ${align} ${below ? 'top-full mt-2' : 'bottom-full mb-2'}`}
                          >
                            <span className="block rounded-xl border border-white/10 bg-charcoal-950 p-3 text-[0.8125rem] leading-snug text-white opacity-0 shadow-xl transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                              <span className="block font-semibold">
                                {b.name || b.subject} · {levelLabel(b.level)}
                              </span>
                              <span className="mt-1 block text-white/85">{daysLabel(b.days)}</span>
                              <span className="block tabular-nums text-white/85">{timeRange(b.startMin, b.endMin)}</span>
                              <span className="block text-white/85">{place(b)}</span>
                              {seats(b) && <span className="mt-1 block font-semibold text-crimson-300">{seats(b)}</span>}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile: day-by-day list */}
          <div className="mt-6 md:hidden">
            <div role="group" aria-label="Day" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
              {DAYS.map((d) => {
                const has = byDay(d.id).length > 0;
                return (
                  <button
                    key={d.id}
                    type="button"
                    aria-pressed={day === d.id}
                    aria-label={`${d.long}${d.id === today ? ', today' : ''}${has ? '' : ', no classes'}`}
                    onClick={() => setDay(d.id)}
                    className={`relative flex min-h-11 min-w-11 flex-1 flex-col items-center justify-center rounded-xl px-2 text-[0.8125rem] font-semibold transition-colors ${focusRing} ${
                      day === d.id
                        ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
                        : 'bg-charcoal-900/[0.04] text-charcoal-700 dark:bg-white/[0.05] dark:text-charcoal-200'
                    }`}
                  >
                    {d.short}
                    {d.id === today && <span className="text-[0.5625rem] font-bold tracking-[0.12em]">TODAY</span>}
                    {has && day !== d.id && <span aria-hidden className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-crimson-600" />}
                  </button>
                );
              })}
            </div>

            {(() => {
              const items = byDay(day).sort((a, b) => Number(b.level === levelId) - Number(a.level === levelId) || a.startMin - b.startMin);
              return items.length === 0 ? (
                <p className="mt-4 rounded-2xl border border-dashed border-charcoal-900/15 p-5 text-[0.9375rem] text-charcoal-700 dark:border-white/15 dark:text-charcoal-200">
                  {copy.emptyDay}
                </p>
              ) : (
                <ul className="mt-4 grid gap-2.5">
                  {items.map((b) => {
                    const selected = b.level === levelId;
                    return (
                      <li key={b.id}>
                        <button
                          type="button"
                          onClick={() => pick(b)}
                          aria-label={`${describe(b)}. Pick this batch in the registration form.`}
                          className={`flex min-h-11 w-full items-center gap-3 rounded-2xl border-l-4 p-4 text-left transition-transform duration-200 motion-safe:active:scale-[0.99] ${LEVEL_COLOR[b.level].bar} ${focusRing} ${
                            selected ? 'bg-white shadow-sm dark:bg-charcoal-800' : 'bg-charcoal-900/[0.04] dark:bg-white/[0.04]'
                          }`}
                        >
                          <span className="min-w-0 flex-1">
                            <span className={`block font-semibold ${selected ? 'text-charcoal-900 dark:text-white' : 'text-charcoal-700 dark:text-charcoal-200'}`}>
                              {b.name || b.subject} <span className="font-normal">· {levelLabel(b.level)}</span>
                            </span>
                            <span className="mt-0.5 block text-[0.875rem] tabular-nums text-charcoal-600 dark:text-charcoal-300">
                              {timeRange(b.startMin, b.endMin)} · {place(b)}
                              {seats(b) ? ` · ${seats(b)}` : ''}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              );
            })()}
          </div>

          <p className="mt-4 text-[0.875rem] text-charcoal-600 dark:text-charcoal-300">{copy.hint}</p>
        </>
      )}

      <div className="mt-3">{contact}</div>
    </div>
  );
}

const linkClass = `inline-flex min-h-11 items-center gap-2 rounded-full text-[0.875rem] font-semibold text-crimson-700 underline-offset-4 hover:underline dark:text-crimson-300 ${focusRing}`;
