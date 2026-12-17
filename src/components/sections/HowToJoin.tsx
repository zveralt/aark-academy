import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { useReveal } from '@/hooks/useReveal';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { howToJoin, type JoinArt } from '@/data/howToJoin';

const { steps } = howToJoin;
const N = steps.length;
/** lg and up: four columns, driven by hover. Below it: one column, driven by scroll. */
const DESKTOP = '(min-width: 1024px)';
/** Below lg, a step turns on when its marker passes this fraction of the screen height. */
const SCROLL_LINE = 0.62;
/** Markers are 2.75rem tall; the line runs between their centres. */
const MARKER_HALF = 22;

const delay = (s: number) => ({ '--d': `${s}s` }) as CSSProperties;

/** Small decorative animations (CSS keyframes in index.css, transform/opacity only). */
function StepArt({ kind, on, base = 0 }: { kind: JoinArt; on: boolean; base?: number }) {
  const line = 'text-charcoal-900/25 dark:text-white/25';
  return (
    <svg viewBox="0 0 144 96" aria-hidden focusable="false" className={`jn-art h-24 w-36 ${on ? 'is-on' : ''}`} style={{ '--base': `${base}s` } as CSSProperties}>
      <g fill="none" stroke="currentColor" strokeWidth="1.5" className={line}>
        {kind === 'form' && <rect x="16" y="10" width="112" height="76" rx="8" />}
        {kind === 'class' && (
          <>
            <rect x="10" y="10" width="124" height="76" rx="8" />
            <path d="M10 22h124" />
          </>
        )}
      </g>

      {kind === 'form' && (
        <>
          {[28, 44, 60].map((y, i) => (
            <g key={y}>
              <rect x="28" y={y} width="72" height="6" rx="3" className="fill-charcoal-900/10 dark:fill-white/10" />
              <rect x="28" y={y} width={[72, 56, 40][i]} height="6" rx="3" className="jn-grow fill-crimson-600 dark:fill-crimson-400" style={delay(0.15 + i * 0.35)} />
            </g>
          ))}
          <g className="jn-pop" style={delay(1.3)}>
            <circle cx="112" cy="72" r="9" className="fill-crimson-600" />
            <path d="M107.5 72l3 3 5.5-6" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </>
      )}

      {kind === 'chat' && (
        <>
          <g className="jn-rise" style={delay(0.1)}>
            <rect x="14" y="14" width="80" height="26" rx="12" className="fill-charcoal-900/10 dark:fill-white/15" />
            <rect x="26" y="24" width="48" height="6" rx="3" className="fill-charcoal-900/25 dark:fill-white/40" />
          </g>
          <g className="jn-rise" style={delay(0.7)}>
            <rect x="50" y="50" width="80" height="30" rx="12" className="fill-crimson-600" />
            {[74, 90, 106].map((cx, i) => (
              <circle key={cx} cx={cx} cy="65" r="3.5" fill="#fff" className="jn-blink" style={delay(1 + i * 0.2)} />
            ))}
          </g>
        </>
      )}

      {kind === 'class' && (
        <>
          {[20, 28, 36].map((cx) => (
            <circle key={cx} cx={cx} cy="16" r="2" className="fill-charcoal-900/25 dark:fill-white/30" />
          ))}
          <g className="jn-blink" style={delay(0.2)}>
            <circle cx="112" cy="16" r="3" className="fill-crimson-600 dark:fill-crimson-400" />
          </g>
          <g className="jn-rise" style={delay(0.15)}>
            <rect x="18" y="30" width="78" height="48" rx="5" className="fill-charcoal-900/10 dark:fill-white/10" />
            <circle cx="57" cy="48" r="8" className="fill-charcoal-900/30 dark:fill-white/35" />
            <path d="M43 74c2-9 8-12 14-12s12 3 14 12z" className="fill-charcoal-900/30 dark:fill-white/35" />
          </g>
          {[34, 46, 58].map((y, i) => (
            <rect key={y} x="104" y={y} width="22" height="5" rx="2.5" className="jn-grow fill-crimson-600/80 dark:fill-crimson-400/80" style={delay(0.5 + i * 0.25)} />
          ))}
        </>
      )}

      {kind === 'portal' &&
        [16, 54, 92].map((x, i) => (
          <g key={x} className="jn-rise" style={delay(0.15 + i * 0.25)}>
            <rect x={x} y="20" width="36" height="58" rx="6" className="fill-charcoal-900/10 stroke-charcoal-900/25 dark:fill-white/10 dark:stroke-white/25" strokeWidth="1.5" />
            {i === 0 && [32, 40, 48, 56].map((y) => <rect key={y} x={x + 7} y={y} width={y === 56 ? 14 : 22} height="3" rx="1.5" className="fill-charcoal-900/35 dark:fill-white/45" />)}
            {i === 1 && (
              <>
                <rect x={x + 7} y="30" width="22" height="8" rx="2" className="fill-crimson-600 dark:fill-crimson-400" />
                {[44, 51, 58].map((y) => <rect key={y} x={x + 7} y={y} width="22" height="3" rx="1.5" className="fill-charcoal-900/35 dark:fill-white/45" />)}
              </>
            )}
            {i === 2 && (
              <>
                <circle cx={x + 18} cy="46" r="11" className="fill-crimson-600" />
                <path d={`M${x + 15} 40.5v11l8.5-5.5z`} fill="#fff" />
              </>
            )}
          </g>
        ))}
    </svg>
  );
}

export function HowToJoin() {
  const reduce = usePrefersReducedMotion();
  const { ref: sectionRef, visible } = useReveal<HTMLElement>({ threshold: 0.15 });
  const listRef = useRef<HTMLOListElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const fillRef = useRef<HTMLSpanElement>(null);
  /** Mouse hover wins; otherwise the step reached by scrolling (below lg) or last clicked/focused. */
  const [hovered, setHovered] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  /** Bumped each time a step becomes active so its art replays (hover feedback). */
  const [plays, setPlays] = useState<number[]>(() => steps.map(() => 0));
  const [lastTop, setLastTop] = useState(0);

  const active = hovered ?? selected;

  // Vertical (mobile) line spans first → last step marker; keep its length in sync with layout.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => setLastTop(itemRefs.current[N - 1]?.offsetTop ?? 0);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (active === null || reduce) return;
    setPlays((p) => p.map((n, i) => (i === active ? n + 1 : n)));
  }, [active, reduce]);

  /** Vertical line fill, 0 to 1. Written straight to the element so scrolling never re-renders for it. */
  const fillTo = (amount: number) => {
    if (fillRef.current) fillRef.current.style.transform = `scaleY(${Math.min(1, Math.max(0, amount)).toFixed(4)})`;
  };

  // Below lg the journey follows the scroll: the line grows with it and each step lights up in turn.
  useEffect(() => {
    const list = listRef.current;
    if (!list || !lastTop) return;
    const desktop = window.matchMedia(DESKTOP);
    let raf = 0;
    const update = () => {
      raf = 0;
      if (desktop.matches) return;
      const reached = window.innerHeight * SCROLL_LINE - list.getBoundingClientRect().top - MARKER_HALF;
      fillTo(reached / lastTop);
      let step: number | null = null;
      itemRefs.current.forEach((item, i) => {
        if (item && item.offsetTop <= reached) step = i;
      });
      setSelected(step);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onLayoutChange = () => {
      setHovered(null);
      setSelected(null);
      queue();
    };
    update();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    desktop.addEventListener('change', onLayoutChange);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      desktop.removeEventListener('change', onLayoutChange);
    };
  }, [lastTop]);

  // A tap or keyboard focus still jumps to a step; below lg the next scroll takes over again.
  const select = (i: number) => {
    setSelected(i);
    if (lastTop) fillTo((itemRefs.current[i]?.offsetTop ?? 0) / lastTop);
  };

  const fillH = active === null ? 0 : active / (N - 1);

  return (
    <section
      id="how-to-join"
      ref={sectionRef}
      aria-labelledby="how-to-join-heading"
      className="section-y bg-white/55 dark:bg-charcoal-800/25"
    >
      <div className="container-x">
        <Reveal className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <span className="eyebrow">{howToJoin.eyebrow}</span>
            <h2 id="how-to-join-heading" className="h-section mt-6">
              {howToJoin.title} <span className="accent-serif text-crimson">{howToJoin.titleAccent}</span>
            </h2>
          </div>
          <Button href={howToJoin.ctaHref}>{howToJoin.ctaLabel}</Button>
        </Reveal>

        <ol
          ref={listRef}
          onPointerLeave={() => setHovered(null)}
          className="relative mt-14 grid grid-cols-1 gap-8 lg:mt-20 lg:grid-cols-4 lg:gap-8"
        >
          {/* Track + fill. Vertical on mobile (marker to marker), horizontal on desktop. */}
          <span
            aria-hidden
            className="absolute left-[1.375rem] top-[1.375rem] w-px bg-charcoal-900/15 dark:bg-white/15 lg:hidden"
            style={{ height: lastTop }}
          />
          <span
            ref={fillRef}
            aria-hidden
            className="absolute left-[1.375rem] top-[1.375rem] w-px origin-top scale-y-0 bg-crimson-600 transition-transform duration-200 ease-out motion-reduce:transition-none dark:bg-crimson-400 lg:hidden"
            style={{ height: lastTop }}
          />
          <span aria-hidden className="absolute left-[1.375rem] right-[calc((100%-6rem)/4-1.375rem)] top-[1.375rem] hidden h-px bg-charcoal-900/15 dark:bg-white/15 lg:block" />
          <span
            aria-hidden
            className="absolute left-[1.375rem] right-[calc((100%-6rem)/4-1.375rem)] top-[1.375rem] hidden h-px origin-left bg-crimson-600 transition-transform duration-500 ease-premium dark:bg-crimson-400 lg:block"
            style={{ transform: `scaleX(${fillH})` }}
          />

          {steps.map((step, i) => {
            const done = active !== null && i <= active;
            const current = i === active;
            return (
              <li
                key={step.title}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                // Mouse on the desktop layout only: a tap also fires "enter" and would hold its step forever.
                onPointerEnter={(e) => e.pointerType === 'mouse' && window.matchMedia(DESKTOP).matches && setHovered(i)}
                className="relative grid grid-cols-[2.75rem_1fr] gap-x-4 lg:grid-cols-1 lg:gap-y-6"
              >
                {/* Marker on the line */}
                <span
                  aria-hidden
                  className={`relative z-[1] grid h-11 w-11 place-items-center rounded-full border text-[0.875rem] font-semibold tabular-nums transition-[background-color,border-color,color,box-shadow] duration-300 ${
                    done
                      ? 'border-crimson-600 bg-crimson-600 text-white'
                      : 'border-charcoal-900/20 bg-offwhite text-charcoal-600 dark:border-white/20 dark:bg-charcoal-900 dark:text-charcoal-300'
                  } ${current ? 'shadow-[0_0_0_6px_rgba(237,41,71,0.18)]' : ''}`}
                >
                  {i + 1}
                </span>

                {/* Card */}
                <div
                  className={`group relative rounded-2xl border p-5 transition-[transform,border-color,background-color,box-shadow] duration-500 ease-premium sm:p-6 ${
                    current
                      ? 'border-crimson/45 bg-white shadow-[0_24px_50px_-30px_rgba(237,41,71,0.45)] motion-safe:-translate-y-1 dark:bg-charcoal-800/80'
                      : 'border-charcoal-900/10 bg-white/60 dark:border-white/10 dark:bg-charcoal-800/40'
                  }`}
                >
                  <div
                    className={`inline-flex rounded-xl border p-1.5 transition-colors duration-300 ${
                      current ? 'border-crimson/30 bg-crimson/[0.06]' : 'border-charcoal-900/10 bg-offwhite/60 dark:border-white/10 dark:bg-charcoal-900/50'
                    }`}
                  >
                    <StepArt
                      key={reduce ? 'still' : plays[i]}
                      kind={step.art}
                      on={reduce || visible}
                      base={plays[i] ? 0 : i * 0.35}
                    />
                  </div>

                  <p className="label-caps mt-5 text-crimson-600 dark:text-crimson-400">Step {String(i + 1).padStart(2, '0')}</p>
                  <h3 className="mt-2 font-display text-xl font-semibold tracking-[-0.02em] text-charcoal-900 dark:text-white">
                    {/* The whole card is the target; this button gives keyboard/touch users the same "hover". */}
                    <button
                      type="button"
                      onClick={() => select(i)}
                      onFocus={() => select(i)}
                      aria-current={current ? 'step' : undefined}
                      className="text-left outline-none after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-crimson focus-visible:after:ring-offset-2 focus-visible:after:ring-offset-offwhite dark:focus-visible:after:ring-offset-charcoal-900"
                    >
                      <span className="sr-only">Step {i + 1}: </span>
                      {step.title}
                    </button>
                  </h3>
                  <span
                    aria-hidden
                    className={`mt-3 block h-px w-10 origin-left bg-crimson-600 transition-transform duration-500 ease-premium dark:bg-crimson-400 ${current ? 'scale-x-100' : 'scale-x-50 opacity-60'}`}
                  />
                  <p
                    className={`mt-3 text-[0.9375rem] leading-7 tracking-[-0.003em] transition-colors duration-300 [text-wrap:pretty] ${
                      current ? 'text-charcoal-800 dark:text-charcoal-100' : 'text-charcoal-600 dark:text-charcoal-300'
                    }`}
                  >
                    {step.body}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
