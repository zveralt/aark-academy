import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';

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

/**
 * The 01–04 strip as a slideshow: one large slide at a time, crossfade + slight slide, a
 * 4-segment progress bar that drives auto-advance (pauses on hover/focus), arrows on desktop,
 * swipe on touch, arrow keys. Every slide sits in the same grid cell, so the height never changes.
 */
export function TrustIndicators() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  const go = useCallback((index: number) => setActive((index + slides.length) % slides.length), []);
  const next = useCallback(() => setActive((i) => (i + 1) % slides.length), []);
  const prev = useCallback(() => setActive((i) => (i - 1 + slides.length) % slides.length), []);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      next();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prev();
    }
  };
  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === 'touch') swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: PointerEvent) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - start.y)) (dx < 0 ? next : prev)();
  };

  const autoplay = !reduced;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Aark at a glance"
      className="overflow-x-clip bg-white/70 dark:bg-charcoal-800/40"
    >
      <div
        className="container-x py-10 sm:py-12 lg:py-14"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPaused(false);
        }}
      >
        <div
          tabIndex={0}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (swipe.current = null)}
          aria-live={autoplay && !paused ? 'off' : 'polite'}
          className="feature-slides relative grid touch-pan-y select-none rounded-2xl outline-none"
        >
          {slides.map((slide, i) => (
            <div
              key={slide.title}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${slides.length}: ${slide.title}`}
              aria-hidden={i !== active}
              data-state={i === active ? 'active' : i < active ? 'before' : 'after'}
              className="feature-slide col-start-1 row-start-1 grid items-center gap-x-10 gap-y-3 sm:grid-cols-[auto_1fr]"
            >
              <span aria-hidden className="feature-numeral font-display font-bold leading-[0.85] tracking-[-0.04em]">
                0{i + 1}
              </span>
              <div className="min-w-0">
                <p className="font-display text-[1.75rem] font-semibold leading-tight tracking-[-0.03em] text-charcoal-900 dark:text-white sm:text-[2.5rem] lg:text-[3rem]">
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

        <div className="mt-8 flex items-center gap-4">
          <div className="grid flex-1 grid-cols-4 gap-2" role="group" aria-label="Choose a slide">
            {slides.map((slide, i) => (
              <button
                key={slide.title}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show ${i + 1}: ${slide.title}`}
                aria-current={i === active ? 'true' : undefined}
                className="group relative flex h-6 items-center"
              >
                <span className="relative block h-[3px] w-full overflow-hidden rounded-full bg-charcoal-900/10 transition-colors duration-300 group-hover:bg-charcoal-900/20 dark:bg-white/10 dark:group-hover:bg-white/20">
                  {i === active && (
                    <span
                      key={`${active}-${autoplay}`}
                      className={`feature-progress absolute inset-0 origin-left rounded-full bg-crimson ${autoplay ? '' : 'is-static'}`}
                      style={{ animationDuration: `${SLIDE_MS}ms`, animationPlayState: paused ? 'paused' : 'running' }}
                      onAnimationEnd={autoplay ? next : undefined}
                    />
                  )}
                </span>
              </button>
            ))}
          </div>
          <div className="hidden gap-2 sm:flex">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous slide"
              className="hover-red grid h-10 w-10 place-items-center rounded-full border border-charcoal-900/15 text-charcoal-800 dark:border-white/15 dark:text-white"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next slide"
              className="hover-red grid h-10 w-10 place-items-center rounded-full border border-charcoal-900/15 text-charcoal-800 dark:border-white/15 dark:text-white"
            >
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
