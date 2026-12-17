import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { BarChart3, BellRing, CalendarClock, FileText, MessageSquareQuote, Users } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { useReveal } from '@/hooks/useReveal';
import { useFinePointer } from '@/hooks/useFinePointer';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { parentDashboard as data, type DemoStudent, type FeatureId, type ParentFeature } from '@/data/parentDashboard';

const ICONS: Record<ParentFeature['icon'], typeof BarChart3> = { chart: BarChart3, bell: BellRing, report: FileText, meeting: Users };

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

/** Counts from the previous value to `target` once `run` is true. Reduced motion → final value, no animation. */
function useCountUp(target: number, run: boolean, reduce: boolean, ms = 1100) {
  const [value, setValue] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    if (!run) return;
    if (reduce) {
      from.current = target;
      setValue(target);
      return;
    }
    const start = from.current;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      const v = Math.round(start + (target - start) * (1 - Math.pow(1 - p, 3)));
      from.current = v;
      setValue(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, run, reduce, ms]);
  return value;
}

/** Animated number as its own small component, so counting only re-renders this text. */
function CountUp({ value, on, reduce, suffix = '' }: { value: number; on: boolean; reduce: boolean; suffix?: string }) {
  const shown = useCountUp(value, on, reduce);
  return (
    <>
      <span aria-hidden>
        {shown}
        {suffix}
      </span>
      <span className="sr-only">
        {value}
        {suffix}
      </span>
    </>
  );
}

const weekChange = (scores: number[], i: number) => (i > 0 ? scores[i] - scores[i - 1] : null);

function describeWeek(scores: number[], i: number) {
  const d = weekChange(scores, i);
  const change =
    d === null ? '' : d === 0 ? `, no change from week ${i}` : `, ${d > 0 ? 'up' : 'down'} ${Math.abs(d)} points from week ${i}`;
  return `Week ${i + 1}: ${scores[i]}%${change}`;
}

/**
 * 8-week bar chart. Bars grow in once via transform (.pd-bar in index.css).
 * Each bar has a transparent HTML button overlay (one tab stop, arrow keys move between weeks)
 * that shows a tooltip on hover or focus.
 */
function ScoreChart({ scores, on }: { scores: number[]; on: boolean }) {
  const n = scores.length;
  const [active, setActive] = useState<number | null>(null);
  const [focusIdx, setFocusIdx] = useState(Math.max(0, n - 1));
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  // Match the viewBox to the rendered width so text stays at its real px size at every breakpoint.
  const boxRef = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(320);
  useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([entry]) => setW(Math.max(260, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (n === 0) return <p className="py-6 text-center text-[0.875rem] text-charcoal-600 dark:text-white/70">No test scores yet.</p>;

  const narrow = W < 400;
  const H = W >= 480 ? 190 : 160;
  const top = 24;
  const bottom = 26;
  const left = narrow ? 4 : 34;
  const plotH = H - top - bottom;
  const slot = (W - left) / n;
  const barW = Math.min(32, slot * 0.55);
  const y = (v: number) => top + plotH * (1 - Math.max(0, Math.min(100, v)) / 100);
  const pct = (v: number, of: number) => `${(v / of) * 100}%`;

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let next = i;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = Math.min(n - 1, i + 1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = Math.max(0, i - 1);
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = n - 1;
    else if (e.key === 'Escape') return setActive(null);
    else return;
    e.preventDefault();
    setFocusIdx(next);
    btns.current[next]?.focus();
  };

  const tip = active !== null ? weekChange(scores, active) : null;

  return (
    <figure>
      <div
        role="group"
        aria-label={`Weekly test scores, last ${n} weeks (sample data). Use the arrow keys to move between weeks.`}
        className="relative"
        ref={boxRef}
      >
        <svg viewBox={`0 0 ${W} ${H}`} aria-hidden className={`pd-chart h-auto w-full ${on ? 'is-on' : ''}`}>
          {[50, 75, 100].map((g) => (
            <g key={g}>
              <line x1={left} x2={W} y1={y(g)} y2={y(g)} className="stroke-charcoal-900/10 dark:stroke-white/10" strokeDasharray="3 4" />
              {!narrow && (
                <text x={left - 6} y={y(g) + 5} textAnchor="end" className="fill-charcoal-600 dark:fill-white/60 text-[13px]">
                  {g}
                </text>
              )}
            </g>
          ))}
          {scores.map((s, i) => {
            const x = left + i * slot + (slot - barW) / 2;
            const isLast = i === n - 1;
            return (
              <g key={i}>
                <rect
                  x={x}
                  y={y(s)}
                  width={barW}
                  height={top + plotH - y(s)}
                  rx="4"
                  className={`pd-bar transition-colors duration-200 ${
                    isLast ? 'fill-crimson-500' : active === i ? 'fill-crimson/50 dark:fill-white/45' : 'fill-crimson/25 dark:fill-white/20'
                  }`}
                  style={{ '--i': i } as CSSProperties}
                />
                <text
                  x={x + barW / 2}
                  y={y(s) - 6}
                  textAnchor="middle"
                  className={`pd-label text-[13px] ${isLast ? 'fill-charcoal-900 dark:fill-white font-bold' : 'fill-charcoal-700 dark:fill-white/75 font-medium'}`}
                  style={{ '--i': i } as CSSProperties}
                >
                  {s}
                </text>
                <text x={x + barW / 2} y={H - 6} textAnchor="middle" className="fill-charcoal-600 dark:fill-white/70 text-[14px]">
                  W{i + 1}
                </text>
              </g>
            );
          })}
        </svg>

        {scores.map((_, i) => (
          <button
            key={i}
            ref={(el) => {
              btns.current[i] = el;
            }}
            type="button"
            tabIndex={i === focusIdx ? 0 : -1}
            aria-label={describeWeek(scores, i)}
            onPointerEnter={() => setActive(i)}
            onPointerLeave={() => setActive(null)}
            onFocus={() => {
              setActive(i);
              setFocusIdx(i);
            }}
            onBlur={() => setActive(null)}
            onKeyDown={(e) => onKey(e, i)}
            className="absolute rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-crimson-400"
            style={{ left: pct(left + i * slot, W), width: pct(slot, W), top: pct(top - 18, H), height: pct(plotH + 18, H) }}
          />
        ))}

        {active !== null && (
          <div
            aria-hidden
            className="pointer-events-none absolute z-10 whitespace-nowrap rounded-lg border border-crimson/25 dark:border-white/15 bg-white dark:bg-charcoal-900 px-2.5 py-1.5 text-[0.75rem] text-charcoal-900 dark:text-white shadow-[0_12px_30px_-12px_rgba(120,20,40,0.35)] dark:shadow-[0_12px_30px_-12px_rgba(0,0,0,0.7)]"
            style={{
              left: pct(left + (active + 0.5) * slot, W),
              top: pct(y(scores[active]), H),
              transform: `translate(${active === 0 ? '-12%' : active === n - 1 ? '-88%' : '-50%'}, calc(-100% - 24px))`,
            }}
          >
            <span className="font-semibold">Week {active + 1}</span> · {scores[active]}%
            {tip !== null && (
              <span className={tip > 0 ? 'ml-1.5 text-crimson-700 dark:text-crimson-200' : 'ml-1.5 text-charcoal-600 dark:text-white/70'}>
                {tip > 0 ? `▲ ${tip}` : tip < 0 ? `▼ ${Math.abs(tip)}` : '— 0'} pts
              </span>
            )}
          </div>
        )}
      </div>

      <table className="sr-only">
        <caption>Weekly test scores (sample data)</caption>
        <thead>
          <tr>
            <th scope="col">Week</th>
            <th scope="col">Score</th>
            <th scope="col">Change from previous week</th>
          </tr>
        </thead>
        <tbody>
          {scores.map((s, i) => {
            const d = weekChange(scores, i);
            return (
              <tr key={i}>
                <td>Week {i + 1}</td>
                <td>{s}%</td>
                <td>{d === null ? 'n/a' : `${d > 0 ? '+' : ''}${d} points`}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </figure>
  );
}

function Tile({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="relative flex min-w-0 flex-col overflow-clip rounded-2xl border border-crimson/15 dark:border-white/10 bg-gradient-to-b from-white dark:from-white/[0.07] to-white/60 dark:to-white/[0.02] p-4">
      <span aria-hidden className="absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-crimson/30 dark:via-white/25 to-transparent" />
      <p className="truncate text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-charcoal-600 dark:text-white/60">{label}</p>
      {children}
    </div>
  );
}

/** Attendance ring — stroke-dashoffset is the only animated property. */
function Ring({ value, on, reduce }: { value: number; on: boolean; reduce: boolean }) {
  const r = 24;
  const c = 2 * Math.PI * r;
  const shown = useCountUp(value, on, reduce);
  return (
    <span className="relative mt-2 inline-grid h-16 w-16 place-items-center">
      <svg viewBox="0 0 56 56" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden>
        <circle cx="28" cy="28" r={r} fill="none" strokeWidth="5" className="stroke-charcoal-900/10 dark:stroke-white/10" />
        <circle
          cx="28"
          cy="28"
          r={r}
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          className="pd-ring stroke-crimson-500"
          strokeDasharray={c}
          strokeDashoffset={on ? c * (1 - Math.max(0, Math.min(100, value)) / 100) : c}
        />
      </svg>
      <span aria-hidden className="font-display text-[1.05rem] font-bold tabular-nums">{shown}%</span>
      <span className="sr-only">{value}%</span>
    </span>
  );
}

export function ParentDashboard() {
  const { ref, visible } = useReveal<HTMLDivElement>({ threshold: 0.25 });
  const reduce = usePrefersReducedMotion();
  const fine = useFinePointer();
  const cardRef = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const on = visible || reduce;

  const d: DemoStudent | undefined = data.demoStudents[idx] ?? data.demoStudents[0];
  const scores = d?.weeklyScores ?? [];
  const avg = Math.round(mean(scores));
  const half = Math.floor(scores.length / 2);
  const early = mean(scores.slice(0, half));
  // Relative change: recent half of the weeks vs the earlier half.
  const trend = early ? Math.round(((mean(scores.slice(half)) - early) / early) * 100) : 0;
  const hwPct = d && d.homework.set ? Math.round((d.homework.done / d.homework.set) * 100) : 0;

  const tiltFrame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(tiltFrame.current), []);
  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (reduce || !fine || !el) return;
    const { clientX, clientY } = e;
    cancelAnimationFrame(tiltFrame.current);
    tiltFrame.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      const x = (clientX - r.left) / r.width - 0.5;
      const y = (clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(1400px) rotateX(${(-y * 3).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg)`;
    });
  };
  const resetTilt = () => {
    cancelAnimationFrame(tiltFrame.current);
    if (cardRef.current) cardRef.current.style.transform = '';
  };

  const shown = data.features.filter((f) => f.enabled);
  if (shown.length === 0) return null; // nothing confirmed yet → claim nothing

  const has = (feature: FeatureId) => shown.some((f) => f.id === feature);
  const w = data.widgets;
  const tileCount = [w.attendance, w.testAverage, w.homework].filter((f) => has(f)).length;

  return (
    <section id="parents" aria-labelledby="parents-heading" className="section-y">
      <div className="container-x">

        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <Reveal>
              <span className="eyebrow">{data.eyebrow}</span>
              <h2 id="parents-heading" className="h-section mt-6">
                {data.title}
                <br />
                <span className="accent-serif text-[1.06em] text-crimson">{data.titleAccent}</span>
              </h2>
              <p className="lede mt-6 max-w-md">{data.lede}</p>
            </Reveal>

            <ul className="mt-8 grid gap-3">
              {shown.map((f, i) => {
                const Icon = ICONS[f.icon];
                return (
                  <Reveal as="li" key={f.id} delay={80 + i * 90}>
                    <div className="flex gap-4 rounded-2xl border border-charcoal-900/10 bg-white/70 p-4 transition duration-300 ease-out dark:border-white/10 dark:bg-charcoal-800/40 sm:p-5 [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:border-crimson/30 [@media(hover:hover)]:hover:shadow-[0_18px_40px_-28px_rgba(237,41,71,0.45)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                      <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-crimson/10 text-crimson-600 dark:bg-crimson/15 dark:text-crimson-400">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-display text-[1.0625rem] font-semibold text-charcoal-900 dark:text-white">
                          {f.title}
                        </h3>
                        <p className="mt-1 text-[0.9375rem] leading-relaxed text-charcoal-600 dark:text-charcoal-300">{f.body}</p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </ul>

            <Reveal delay={80 + shown.length * 90} className="mt-8">
              <Button href={data.ctaHref}>{data.ctaLabel}</Button>
            </Reveal>
          </div>

          {/* Mockup — sample data, always labelled "Demo". Styles: `.pd-panel` in index.css. */}
          {d && (
          <Reveal className="lg:col-span-7" delay={120}>
            <div
              ref={ref}
              className="relative"
              onPointerMove={fine && !reduce ? tilt : undefined}
              onPointerLeave={fine ? resetTilt : undefined}
            >
              <div
                aria-hidden
                className="pointer-events-none absolute -inset-x-4 -inset-y-10 opacity-70 dark:opacity-50 sm:-inset-10"
                style={{ background: 'radial-gradient(60% 55% at 60% 45%, rgb(237 41 71 / 0.28), transparent 70%)' }}
              />
              <div
                ref={cardRef}
                role="group"
                aria-label="Demo parent dashboard with sample data for a fictional student"
                className="pd-card relative overflow-clip rounded-[1.75rem] [contain:layout_paint] pd-panel p-4 text-charcoal-900 dark:text-white sm:p-6"
              >
                <div
                  aria-hidden
                  className="pd-panel-light pointer-events-none absolute inset-0"
                />

                <div className="relative">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-crimson-500 to-crimson-700 font-display text-lg font-bold text-white shadow-[0_8px_20px_-8px_rgba(237,41,71,0.8)]">
                        {d.studentName.charAt(0)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-display text-[1.0625rem] font-semibold leading-tight sm:text-lg">{d.studentName}</p>
                        <p className="mt-0.5 truncate text-[0.8125rem] text-charcoal-600 dark:text-white/60">
                          {d.level} · {d.batch}
                          <span className="hidden sm:inline"> · Parent view</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <span className="rounded-full border border-crimson-400/60 bg-crimson-500/10 px-2.5 py-1 text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-crimson-700 dark:text-crimson-200">
                        Demo<span className="hidden sm:inline"> · sample student</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[0.75rem] text-charcoal-600 dark:text-white/60">
                        <span aria-hidden className="pd-pulse relative h-2 w-2 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                        Updated today
                      </span>
                    </div>
                  </div>

                  {data.demoStudents.length > 1 && (
                    <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                      <span className="text-[0.75rem] text-charcoal-600 dark:text-white/60" id="pd-student-label">
                        Sample student
                      </span>
                      <div role="group" aria-labelledby="pd-student-label" className="grid grid-flow-col auto-cols-fr rounded-full border border-crimson/15 dark:border-white/10 bg-white/70 dark:bg-white/[0.04] p-1 sm:inline-grid">
                        {data.demoStudents.map((s, i) => (
                          <button
                            key={s.id}
                            type="button"
                            aria-pressed={i === idx}
                            onClick={() => setIdx(i)}
                            className={`min-h-10 rounded-full px-4 text-[0.8125rem] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-400 ${
                              i === idx ? 'bg-crimson-600 text-white dark:bg-white dark:text-charcoal-950' : 'text-charcoal-700 dark:text-white/75 hover:text-charcoal-900 dark:hover:text-white'
                            }`}
                          >
                            {s.studentName}
                          </button>
                        ))}
                      </div>
                      <span className="sr-only" aria-live="polite">
                        Showing sample student {d.studentName}
                      </span>
                    </div>
                  )}

                  {/* Stat tiles */}
                  <div className={`mt-5 grid grid-cols-2 gap-3 [&>*:last-child:nth-child(odd)]:col-span-2 ${tileCount === 3 ? 'sm:grid-cols-3 sm:[&>*:last-child:nth-child(odd)]:col-span-1' : ''}`}>
                    {has(w.attendance) && (
                      <Tile label="Attendance">
                        <Ring value={d.attendancePercent} on={on} reduce={reduce} />
                      </Tile>
                    )}
                    {has(w.testAverage) && (
                      <Tile label="Test average">
                        <p className="mt-3 font-display text-[1.875rem] font-bold leading-none tracking-tight tabular-nums sm:text-[2rem]">
                          <CountUp value={avg} on={on} reduce={reduce} suffix="%" />
                        </p>
                        <p className="mt-auto flex flex-wrap items-center gap-x-1.5 gap-y-1 pt-3 text-[0.75rem] text-charcoal-600 dark:text-white/60">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold tabular-nums ${trend >= 0 ? 'bg-emerald-600/10 dark:bg-emerald-400/15 text-emerald-700 dark:text-emerald-300' : 'bg-charcoal-900/10 dark:bg-white/10 text-charcoal-900 dark:text-white'}`}
                          >
                            <span aria-hidden>{trend >= 0 ? '▲' : '▼'}</span>
                            <span className="sr-only">{trend >= 0 ? 'Up' : 'Down'}</span>
                            {Math.abs(trend)}%
                          </span>
                          <span className="whitespace-nowrap">vs earlier weeks</span>
                        </p>
                      </Tile>
                    )}
                    {has(w.homework) && (
                      <Tile label="Homework">
                        <p className="mb-3 mt-3 font-display text-[1.875rem] font-bold leading-none tracking-tight tabular-nums sm:text-[2rem]">
                          {d.homework.done}
                          <span className="text-charcoal-600 dark:text-white/45">/{d.homework.set}</span>
                        </p>
                        <div
                          className="mt-auto h-1.5 overflow-hidden rounded-full bg-charcoal-900/10 dark:bg-white/10"
                          role="progressbar"
                          aria-label="Homework completed"
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={hwPct}
                        >
                          <div className="pd-hw h-full w-full origin-left rounded-full bg-crimson-500" style={{ transform: `scaleX(${on ? hwPct / 100 : 0})` }} />
                        </div>
                        <p className="mt-2 text-[0.75rem] text-charcoal-600 dark:text-white/60">{hwPct}% completed</p>
                      </Tile>
                    )}
                  </div>

                  {has(w.chart) && (
                    <div className="mt-3 rounded-2xl border border-crimson/15 dark:border-white/10 bg-white/70 dark:bg-white/[0.03] p-3 sm:p-4">
                      <p className="text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-charcoal-600 dark:text-white/70">Weekly tests · last 8 weeks</p>
                      <div className="mt-2">
                        <ScoreChart key={d.id} scores={scores} on={on} />
                      </div>
                    </div>
                  )}

                  {has(w.teacherNote) && (
                    <div className="mt-3 rounded-2xl border border-crimson/15 dark:border-white/10 bg-white/70 dark:bg-white/[0.03] p-3 sm:p-4">
                      <p className="flex items-center gap-1.5 text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-charcoal-600 dark:text-white/70">
                        <MessageSquareQuote className="h-3.5 w-3.5" aria-hidden /> Teacher note
                      </p>
                      <div className="mt-3 flex items-center gap-2.5">
                        <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-charcoal-900/10 dark:bg-white/10 text-[0.6875rem] font-bold tracking-wide">
                          {d.teacher.initials}
                        </span>
                        <p className="min-w-0 text-[0.8125rem] text-charcoal-600 dark:text-white/60">
                          <span className="font-semibold text-charcoal-900 dark:text-white">{d.teacher.name}</span> · {d.teacher.when}
                        </p>
                      </div>
                      <p className="mt-2.5 rounded-2xl rounded-tl-md bg-crimson/[0.07] dark:bg-white/[0.07] px-4 py-3 text-[0.9375rem] leading-relaxed text-charcoal-800 dark:text-white/90 sm:ml-[2.625rem]">
                        {d.teacher.note}
                      </p>
                    </div>
                  )}

                  {has(w.nextClass) && (
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-2xl border border-dashed border-crimson/35 dark:border-white/25 px-4 py-3 text-[0.875rem]">
                      <span className="inline-flex items-center gap-1.5 text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-crimson-700 dark:text-crimson-300">
                        <CalendarClock className="h-3.5 w-3.5" aria-hidden /> Next class
                      </span>
                      <span className="font-semibold">
                        {d.nextClass.day} · {d.nextClass.time}
                      </span>
                      <span className="text-charcoal-700 dark:text-white/75">{d.nextClass.location}</span>
                      <span className="text-charcoal-700 dark:text-white/75">{d.nextClass.topic}</span>
                    </div>
                  )}

                  <p className="mt-4 text-[0.75rem] text-charcoal-600 dark:text-white/60">Sample data for illustration — not a real student.</p>
                </div>
              </div>
            </div>
          </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
