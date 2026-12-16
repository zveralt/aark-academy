import { useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, MessageCircle } from 'lucide-react';
import type { ModeId } from '@/data/registration';
import { WHATSAPP_NUMBER, timetable, timetableCopy as copy, type DayId } from '@/data/timetable';
import { batchHref } from '@/lib/fees';
import { DAYS, axisSegments, classesFor, compactRange, displayName, hourLabel, layoutDay, timeRange, todayId, type ValidBatch } from '@/lib/timetable';
import { focusRing, glassCard } from './styles';
import { useRegisterJump } from './useRegisterJump';

const HOUR_PX = 56;
/** Height of the break drawn where empty hours are cut out of the grid. */
const GAP_PX = 26;

const place = (b: ValidBatch) => b.location || (b.mode === 'online' ? 'Zoom' : 'On campus');
const seats = (b: ValidBatch) => (typeof b.seatsLeft === 'number' ? `${b.seatsLeft} seat${b.seatsLeft === 1 ? '' : 's'} left` : null);
const dayLong = (d: DayId) => DAYS.find((x) => x.id === d)?.long ?? d;
const describe = (b: ValidBatch) =>
  [`${b.group} ${displayName(b)}`, dayLong(b.day), timeRange(b.startMin, b.endMin), place(b), seats(b)].filter(Boolean).join(', ');

type Props = { mode: ModeId };

export function TimetableCard({ mode }: Props) {
  const uid = useId();
  const jump = useRegisterJump();
  const today = useMemo(() => todayId(), []);

  const [levelIndex, setLevelIndex] = useState(0);
  const [subIndex, setSubIndex] = useState<Record<string, number>>({});
  const [pickedDay, setPickedDay] = useState<DayId | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const level = timetable[levelIndex];
  const sub = level.subLevels[subIndex[level.id] ?? 0] ?? level.subLevels[0];
  const list = useMemo(() => (sub && sub.mode === mode ? classesFor(sub) : []), [sub, mode]);
  const byDay = (d: DayId) => list.filter((b) => b.day === d);
  const layouts = useMemo(() => Object.fromEntries(DAYS.map((d) => [d.id, layoutDay(list.filter((b) => b.day === d.id))])), [list]);
  // A day with side-by-side classes gets one share of width per lane, so each class keeps a full day's width.
  const gridCols = `3rem ${DAYS.map((d) => `minmax(0,${layouts[d.id].lanes}fr)`).join(' ')}`;
  const pick = (b: ValidBatch) => jump(batchHref(b));

  // Mobile day: the one the visitor tapped, else today if it has classes, else the next day that does.
  const order = [...DAYS.slice(DAYS.findIndex((d) => d.id === today)), ...DAYS.slice(0, DAYS.findIndex((d) => d.id === today))];
  const day = pickedDay ?? order.find((d) => byDay(d.id).length)?.id ?? today;

  function selectLevel(i: number, focus = false) {
    setLevelIndex(i);
    setPickedDay(null);
    if (focus) tabRefs.current[i]?.focus();
  }
  function onTabKey(e: KeyboardEvent<HTMLDivElement>) {
    const last = timetable.length - 1;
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

  // Desktop grid geometry: hour segments stacked with a short break between them.
  const segments = axisSegments(list);
  const segTops = segments.reduce<number[]>((tops, s, i) => {
    tops.push(i === 0 ? 0 : tops[i - 1] + (segments[i - 1].to - segments[i - 1].from) * HOUR_PX + GAP_PX);
    return tops;
  }, []);
  const height = segments.length ? segTops[segTops.length - 1] + (segments[segments.length - 1].to - segments[segments.length - 1].from) * HOUR_PX : 0;
  const yOf = (min: number) => {
    const i = segments.findIndex((s) => min >= s.from * 60 && min <= s.to * 60);
    return i < 0 ? 0 : segTops[i] + ((min - segments[i].from * 60) / 60) * HOUR_PX;
  };

  const contact = WHATSAPP_NUMBER ? (
    <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer" className={linkClass}>
      <MessageCircle aria-hidden className="h-4 w-4" /> {copy.otherTiming}
    </a>
  ) : (
    <Link to={copy.otherTimingFallbackHref} className={linkClass}>
      <MessageCircle aria-hidden className="h-4 w-4" /> {copy.otherTiming}
    </Link>
  );

  const panelId = `${uid}-tt-panel`;
  const tabId = (i: number) => `${uid}-tt-tab-${i}`;

  return (
    <div className={glassCard}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-semibold tracking-tight text-charcoal-900 dark:text-white">{copy.title}</h3>
          <p className="mt-1 text-[0.875rem] text-charcoal-600 dark:text-charcoal-300">
            {mode === 'online' ? 'Online' : 'On campus'} · Pakistan time
          </p>
        </div>
        <div
          role="tablist"
          aria-label="Timetable level"
          onKeyDown={onTabKey}
          className="inline-flex gap-1 rounded-full border border-charcoal-900/10 bg-white/70 p-1 dark:border-white/10 dark:bg-charcoal-800/50"
        >
          {timetable.map((l, i) => (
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
              className={`min-h-11 whitespace-nowrap rounded-full px-5 text-[0.9375rem] font-semibold transition-colors ${focusRing} ${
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

      <div id={panelId} role="tabpanel" aria-labelledby={tabId(levelIndex)}>
        <div role="group" aria-label={`${level.label} group`} className="mt-5 flex flex-wrap gap-2">
          {level.subLevels.map((s, i) => {
            const on = s.id === sub?.id;
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setSubIndex((m) => ({ ...m, [level.id]: i }));
                  setPickedDay(null);
                }}
                className={`min-h-11 rounded-full border px-5 text-[0.875rem] font-semibold transition-colors ${focusRing} ${
                  on
                    ? 'border-charcoal-900 bg-charcoal-900 text-white dark:border-white dark:bg-white dark:text-charcoal-900'
                    : 'border-charcoal-900/15 text-charcoal-700 hover:border-charcoal-900/40 dark:border-white/15 dark:text-charcoal-200 dark:hover:border-white/40'
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>

        {list.length === 0 ? (
          <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-charcoal-900/15 px-6 py-12 text-center dark:border-white/15">
            <span aria-hidden className="grid h-12 w-12 place-items-center rounded-2xl bg-crimson/10 text-crimson-600 dark:bg-crimson/15 dark:text-crimson-300">
              <CalendarClock className="h-6 w-6" />
            </span>
            <p className="mt-4 font-display text-lg font-semibold text-charcoal-900 dark:text-white">{copy.comingSoonTitle}</p>
            <p className="mt-2 max-w-sm text-[0.9375rem] text-charcoal-600 dark:text-charcoal-300">{copy.comingSoonBody}</p>
          </div>
        ) : (
          <>
            {/* Desktop / tablet: weekly grid */}
            <div className="mt-6 hidden md:block">
              <div className="sr-only">
                <h4>{sub?.label} weekly schedule as a list</h4>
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

              <div className="grid [--tt-line:rgba(15,15,20,0.08)] dark:[--tt-line:rgba(255,255,255,0.08)]" style={{ gridTemplateColumns: gridCols }}>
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
                  {segments.flatMap((s, si) =>
                    Array.from({ length: s.to - s.from + 1 }, (_, i) => (
                      <span
                        key={`${si}-${i}`}
                        className="absolute right-2 -translate-y-1/2 whitespace-nowrap text-[0.6875rem] tabular-nums text-charcoal-600 dark:text-charcoal-300"
                        style={{ top: segTops[si] + i * HOUR_PX }}
                      >
                        {hourLabel(s.from + i)}
                      </span>
                    )),
                  )}
                </div>

                {DAYS.map((d, dayIdx) => {
                  const { placed } = layouts[d.id];
                  return (
                    <div
                      key={d.id}
                      className={`relative border-l border-charcoal-900/[0.07] dark:border-white/[0.07] ${d.id === today ? 'rounded-b-xl bg-crimson-600/[0.07] dark:bg-crimson-500/[0.1]' : ''}`}
                      style={{ height }}
                    >
                      {/* Hour lines per segment, and a hatched break where empty hours were cut out. */}
                      {segments.map((s, si) => (
                        <span
                          key={si}
                          aria-hidden
                          className="absolute inset-x-0"
                          style={{
                            top: segTops[si],
                            height: (s.to - s.from) * HOUR_PX + 1,
                            backgroundImage: `repeating-linear-gradient(to bottom, var(--tt-line) 0 1px, transparent 1px ${HOUR_PX}px)`,
                          }}
                        />
                      ))}
                      {segments.slice(1).map((_, si) => (
                        <span
                          key={`gap-${si}`}
                          aria-hidden
                          className="absolute inset-x-0 opacity-70"
                          style={{
                            top: segTops[si + 1] - GAP_PX + 6,
                            height: GAP_PX - 12,
                            backgroundImage: 'repeating-linear-gradient(-45deg, var(--tt-line) 0 1px, transparent 1px 6px)',
                          }}
                        />
                      ))}

                      {placed.map(({ batch: b, lane, lanes }) => {
                        const top = yOf(b.startMin);
                        const style: CSSProperties = {
                          top: top + 1,
                          height: yOf(b.endMin) - top - 2,
                          left: `calc(${(lane * 100) / lanes}% + 2px)`,
                          width: `calc(${100 / lanes}% - 4px)`,
                        };
                        const below = top < height / 2;
                        const align = dayIdx <= 1 ? 'left-0' : dayIdx >= 5 ? 'right-0' : 'left-1/2 -translate-x-1/2';
                        return (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => pick(b)}
                            aria-label={`${describe(b)}. Pick this class in the registration form.`}
                            style={style}
                            className={`group absolute z-[1] rounded-lg bg-crimson-600 text-left text-white shadow-[0_8px_20px_-10px_rgba(0,0,0,0.6)] transition-[transform,box-shadow] duration-200 hover:z-20 hover:shadow-[0_14px_28px_-12px_rgba(0,0,0,0.7)] focus-visible:z-20 motion-safe:hover:-translate-y-0.5 motion-safe:focus-visible:-translate-y-0.5 px-1.5 py-1 ${focusRing}`}
                          >
                            <span aria-hidden className="block h-full overflow-hidden">
                              <span className="line-clamp-2 text-[0.6875rem] font-semibold leading-tight">{displayName(b)}</span>
                              <span className="mt-0.5 block text-[0.6875rem] leading-tight tabular-nums opacity-90">{compactRange(b.startMin, b.endMin)}</span>
                            </span>
                            {/* Tooltip (visual only: the button's label carries the same text) */}
                            <span aria-hidden className={`pointer-events-none absolute z-30 w-52 ${align} ${below ? 'top-full mt-2' : 'bottom-full mb-2'}`}>
                              <span className="block rounded-xl border border-white/10 bg-charcoal-950 p-3 text-[0.8125rem] leading-snug text-white opacity-0 shadow-xl transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                                <span className="block font-semibold">
                                  {displayName(b)} · {b.group}
                                </span>
                                <span className="mt-1 block text-white/85">{d.long}</span>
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

            {/* Mobile: day-by-day list; overlapping classes sit side by side. */}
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
                      onClick={() => setPickedDay(d.id)}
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
                const { placed } = layouts[day];
                if (!placed.length) {
                  return (
                    <p className="mt-4 rounded-2xl border border-dashed border-charcoal-900/15 p-5 text-[0.9375rem] text-charcoal-700 dark:border-white/15 dark:text-charcoal-200">
                      {copy.emptyDay}
                    </p>
                  );
                }
                const clusters = placed.reduce<(typeof placed)[]>((acc, p) => {
                  if (acc.length && acc[acc.length - 1][0].cluster === p.cluster) acc[acc.length - 1].push(p);
                  else acc.push([p]);
                  return acc;
                }, []);
                return (
                  <ul className="mt-4 grid gap-2.5">
                    {clusters.map((group) => (
                      <li key={group[0].batch.id}>
                        <ul className={`grid gap-2.5 ${group[0].lanes > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                          {group.map(({ batch: b }) => (
                            <li key={b.id}>
                              <button
                                type="button"
                                onClick={() => pick(b)}
                                aria-label={`${describe(b)}. Pick this class in the registration form.`}
                                className={`flex h-full min-h-11 w-full items-center rounded-2xl border-l-4 border-crimson-600 bg-white p-4 text-left shadow-sm transition-transform duration-200 motion-safe:active:scale-[0.99] dark:bg-charcoal-800 ${focusRing}`}
                              >
                                <span className="min-w-0 flex-1">
                                  <span className="block font-semibold text-charcoal-900 dark:text-white">{displayName(b)}</span>
                                  <span className="mt-0.5 block text-[0.875rem] tabular-nums text-charcoal-600 dark:text-charcoal-300">
                                    {timeRange(b.startMin, b.endMin)}
                                    {group[0].lanes > 1 ? '' : ` · ${place(b)}`}
                                    {seats(b) ? ` · ${seats(b)}` : ''}
                                  </span>
                                </span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ul>
                );
              })()}
            </div>

            <p className="mt-4 text-[0.875rem] text-charcoal-600 dark:text-charcoal-300">{copy.hint}</p>
          </>
        )}
      </div>

      <div className="mt-3">{contact}</div>
    </div>
  );
}

const linkClass = `inline-flex min-h-11 items-center gap-2 rounded-full text-[0.875rem] font-semibold text-crimson-700 underline-offset-4 hover:underline dark:text-crimson-300 ${focusRing}`;
