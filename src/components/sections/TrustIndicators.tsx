import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';

const slides = [
  {
    title: 'Academic Programs',
    sub: 'O Level & A Level (AS + A2)',
    detail: 'Cambridge syllabuses, taught subject by subject, from your first O Level year through to A2.',
  },
  {
    title: 'Experienced Educators',
    sub: 'Subject-specialist faculty',
    detail: 'Every subject is taught by a teacher who specialises in it, at O Level, A Level or both.',
  },
  {
    title: 'Online Learning',
    sub: 'Accessible from anywhere in Pakistan',
    detail: 'Live classes you join from home, with the same teachers wherever you are.',
  },
  {
    title: 'Structured Curriculum',
    sub: 'Clear progression for every learner',
    detail: 'Topics follow the syllabus step by step, with past papers to practise from along the way.',
  },
];

/** Time each slide stays up; the active progress segment fills over exactly this long. */
const SLIDE_MS = 4500;

const arrowCls =
  'hover-red grid h-11 w-11 place-items-center rounded-full border border-charcoal-900/15 text-charcoal-800 dark:border-white/15 dark:text-white';

/** `turn` changes on every move, so the progress fill always restarts from empty. */
type Show = { active: number; leaving: number | null; dir: 1 | -1; turn: number };

/**
 * The 01–04 strip as a slideshow: one large slide at a time inside one box, crossfade + slight
 * slide, and a 4-segment progress bar that drives auto-advance (pauses on hover, keyboard focus
 * and off screen). Arrows, swipe and arrow keys work everywhere. Every slide sits in the same
 * grid cell, so the height never changes.
 */
export function TrustIndicators() {
  const [{ active, leaving, dir, turn }, setShow] = useState<Show>({ active: 0, leaving: null, dir: 1, turn: 0 });
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [reduced, setReduced] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry!.isIntersecting), { threshold: 0.35 });
    if (boxRef.current) io.observe(boxRef.current);
    return () => io.disconnect();
  }, []);

  const step = useCallback(
    (by: 1 | -1) =>
      setShow((s) => ({ active: (s.active + by + slides.length) % slides.length, leaving: s.active, dir: by, turn: s.turn + 1 })),
    [],
  );
  const go = (index: number) =>
    setShow((s) => (index === s.active ? s : { active: index, leaving: s.active, dir: index > s.active ? 1 : -1, turn: s.turn + 1 }));

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    setFocused(true);
    step(e.key === 'ArrowRight' ? 1 : -1);
  };
  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === 'touch') swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: PointerEvent) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - start.y)) step(dx < 0 ? 1 : -1);
  };

  const paused = hovered || focused || !onScreen;

  return (
    <section aria-roledescription="carousel" aria-label="Aark at a glance" className="container-x py-10 sm:py-12 lg:py-14">
      <div
        ref={boxRef}
        className="overflow-hidden rounded-[1.5rem] border border-charcoal-900/10 bg-white/80 p-6 dark:border-white/10 dark:bg-charcoal-800/50 sm:p-10 lg:px-14 lg:py-12"
        // Mouse only: a tap also fires "enter" on phones and would leave the slideshow paused.
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        // Keyboard focus only: clicking an arrow must not leave the slideshow paused.
        onFocus={(e) => setFocused(e.target.matches(':focus-visible'))}
        onBlur={() => setFocused(false)}
      >
        <div
          tabIndex={0}
          role="group"
          aria-label="Slides, use the left and right arrow keys"
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (swipe.current = null)}
          aria-live={reduced || paused ? 'polite' : 'off'}
          style={{ '--dir': dir } as CSSProperties}
          className="feature-slides grid min-h-[17rem] touch-pan-y select-none rounded-2xl outline-none sm:min-h-[13rem]"
        >
          {slides.map((slide, i) => (
            <div
              key={slide.title}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${slides.length}: ${slide.title}`}
              aria-hidden={i !== active}
              data-state={i === active ? 'active' : i === leaving ? 'leaving' : 'idle'}
              data-animate={leaving === null ? undefined : ''}
              className="feature-slide col-start-1 row-start-1 grid min-w-0 content-center items-center gap-x-10 gap-y-5 sm:grid-cols-[auto_minmax(0,1fr)] lg:gap-x-14"
            >
              <span aria-hidden className="feature-numeral font-display font-bold leading-none tracking-[-0.04em] tabular-nums">
                0{i + 1}
              </span>
              <div className="min-w-0">
                <p className="font-display text-[1.625rem] font-semibold leading-tight tracking-[-0.03em] text-charcoal-900 dark:text-white sm:text-[2.25rem] lg:text-[2.75rem]">
                  {slide.title}
                </p>
                <p className="mt-2 text-[1rem] font-semibold text-crimson-700 dark:text-crimson-300 sm:text-[1.125rem]">{slide.sub}</p>
                <p className="mt-2 max-w-xl text-[0.9375rem] leading-relaxed text-charcoal-600 dark:text-charcoal-300 sm:text-[1rem]">
                  {slide.detail}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center gap-4 sm:mt-8">
          <div className="grid flex-1 grid-cols-4 gap-2" role="group" aria-label="Choose a slide">
            {slides.map((slide, i) => (
              <button
                key={slide.title}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show ${i + 1}: ${slide.title}`}
                aria-current={i === active ? 'true' : undefined}
                className="group flex h-11 items-center rounded-lg"
              >
                <span className="relative block h-[3px] w-full overflow-hidden rounded-full bg-charcoal-900/10 transition-colors duration-300 group-hover:bg-charcoal-900/20 dark:bg-white/10 dark:group-hover:bg-white/20">
                  {i < active && <span className="feature-progress is-full absolute inset-0 rounded-full bg-crimson" />}
                  {i === active && (
                    <span
                      key={turn}
                      className={`feature-progress absolute inset-0 origin-left rounded-full bg-crimson ${reduced ? 'is-full' : ''}`}
                      style={{ animationDuration: `${SLIDE_MS}ms`, animationPlayState: paused ? 'paused' : 'running' }}
                      onAnimationEnd={reduced ? undefined : () => step(1)}
                    />
                  )}
                </span>
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => step(-1)} aria-label="Previous slide" className={arrowCls}>
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Next slide" className={arrowCls}>
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
