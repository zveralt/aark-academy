import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { ArrowLeft, ArrowRight, Star } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import { PlaceholderChip, SampleChip } from '@/components/ui/Placeholder';
import { testimonials, type Testimonial } from '@/data/testimonials';

type Audience = 'parent' | 'student';
const audienceOf = (t: Testimonial): Audience => t.audience ?? 'student';
const TABS: { id: Audience; label: string }[] = [
  { id: 'parent', label: 'Parent reviews' },
  { id: 'student', label: 'Student reviews' },
];

function Stars({ rating }: { rating: number }) {
  return (
    <span className="mt-2 flex items-center gap-1.5 sm:mt-3" role="img" aria-label={`${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden
          className={`h-4 w-4 sm:h-5 sm:w-5 ${n <= Math.round(rating) ? 'fill-crimson text-crimson drop-shadow-[0_0_8px_rgba(237,41,71,0.35)] dark:drop-shadow-[0_0_8px_rgba(237,41,71,0.55)]' : 'text-charcoal-900/20 dark:text-white/25'}`}
        />
      ))}
    </span>
  );
}

export function Testimonials() {
  const present = TABS.filter((tab) => testimonials.some((t) => audienceOf(t) === tab.id));
  const [audience, setAudience] = useState<Audience>(present[0]?.id ?? 'student');
  const [index, setIndex] = useState(0);
  const dragX = useRef<number | null>(null);

  // Renders while src/data/testimonials.ts has entries; placeholder cards carry the PLACEHOLDER chip.
  if (testimonials.length === 0) return null;

  const list = testimonials.filter((t) => audienceOf(t) === audience);
  const t = list[Math.min(index, list.length - 1)];
  const go = (dir: number) => setIndex((i) => (i + dir + list.length) % list.length);
  const pick = (id: Audience) => {
    setAudience(id);
    setIndex(0);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') go(-1);
    if (e.key === 'ArrowRight') go(1);
  };
  const onDown = (e: PointerEvent) => {
    dragX.current = e.clientX;
  };
  const onUp = (e: PointerEvent) => {
    if (dragX.current === null) return;
    const dx = e.clientX - dragX.current;
    dragX.current = null;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  };

  const navBtn =
    'group grid h-11 w-11 place-items-center rounded-full border border-crimson/35 bg-white/60 text-crimson backdrop-blur-md transition-[transform,box-shadow,border-color,background-color] duration-300 hover:scale-105 hover:border-crimson hover:bg-crimson/10 hover:shadow-[0_0_24px_-4px_rgba(237,41,71,0.6)] dark:bg-white/[0.03]';

  return (
    <section id="results" className="section-y scroll-mt-24" aria-labelledby="testimonials-title">
      <div className="container-x">
        <Reveal className="flex flex-col items-center text-center">
          <span className="flex items-center gap-3 text-[0.6875rem] font-semibold uppercase tracking-[0.3em] text-crimson">
            <span aria-hidden className="h-px w-8 bg-crimson" />
            Student voices
            <span aria-hidden className="h-px w-8 bg-crimson" />
          </span>
          <h2 id="testimonials-title" className="h-section mt-5 max-w-3xl !text-4xl sm:!text-5xl lg:!text-6xl">
            Voices from the <span className="accent-serif text-crimson">Aark community.</span>
          </h2>
        </Reveal>

        {present.length > 1 && (
          <Reveal className="mt-9 flex justify-center">
            <div role="tablist" aria-label="Review audience" className="inline-flex gap-1 rounded-full border border-charcoal-900/10 bg-white/70 p-1 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              {present.map((tab) => {
                const on = tab.id === audience;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => pick(tab.id)}
                    className={`relative min-h-11 rounded-full px-5 text-[0.6875rem] font-semibold uppercase tracking-[0.2em] transition-colors duration-300 sm:px-7 ${
                      on
                        ? 'bg-[linear-gradient(135deg,#ff5c63,#ED2947_55%,#b41430)] text-white shadow-[0_10px_30px_-10px_rgba(237,41,71,0.7)]'
                        : 'text-charcoal-600 hover:text-charcoal-900 dark:text-charcoal-300 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </Reveal>
        )}

        <Reveal className="relative mx-auto mt-9 max-w-3xl">
          <div aria-hidden className="pointer-events-none absolute -inset-x-4 -inset-y-16 -z-10 sm:-inset-x-8 lg:-inset-x-16 bg-[radial-gradient(ellipse_at_50%_60%,rgba(237,41,71,0.28),transparent_62%)] blur-2xl" />
          <figure
            tabIndex={0}
            onKeyDown={onKey}
            onPointerDown={onDown}
            onPointerUp={onUp}
            aria-roledescription="carousel"
            aria-label={`${audience === 'parent' ? 'Parent' : 'Student'} review ${index + 1} of ${list.length}`}
            className={`quote-feature relative cursor-grab touch-pan-y select-none overflow-hidden rounded-[1.75rem] text-charcoal-900 outline-none dark:text-white focus-visible:ring-2 focus-visible:ring-crimson active:cursor-grabbing ${
              t.placeholder ? '!border-2 !border-dashed !border-crimson-600/70' : ''
            }`}
          >
            {t.placeholder && <PlaceholderChip className="absolute right-5 top-4" />}
            {t.sample && <SampleChip className="absolute right-5 top-4 z-10 dark:!text-white/70" />}
            {/* Every review sits in the same grid cell, so the card keeps the tallest one's height. */}
            <div className="grid">
              {testimonials.map((item, i) => {
                const on = item === t;
                return (
                  <div
                    key={i}
                    aria-hidden={!on}
                    className={`flex flex-col px-5 pt-11 transition-opacity duration-500 ease-premium [grid-area:1/1] sm:px-14 sm:pt-14 ${
                      on ? 'opacity-100' : 'pointer-events-none invisible opacity-0'
                    }`}
                  >
                  <div className="flex justify-center">
                    <span className="rounded-full border border-crimson/30 bg-white/60 px-4 py-1.5 text-[0.625rem] font-semibold uppercase tracking-[0.28em] text-crimson-700 dark:border-white/15 dark:bg-white/[0.04] dark:text-white/75">
                      #{audienceOf(item) === 'parent' ? 'ParentReview' : 'StudentReview'}
                      {item.grade ? ` · Grade ${item.grade}` : ''}
                    </span>
                  </div>
                  <blockquote className="mx-auto mt-5 max-w-2xl text-center text-[1.0625rem] font-light leading-snug text-charcoal-900 [text-wrap:pretty] dark:text-white sm:mt-7 sm:text-[1.75rem]">
                    <span className="text-crimson/80">“</span>
                    {item.quote}
                    <span className="text-crimson/80">”</span>
                  </blockquote>
                  <figcaption className="mt-5 text-center sm:mt-8">
                    <span className="block font-display text-lg font-bold uppercase tracking-[-0.01em] sm:text-2xl">{item.name}</span>
                    <span className="mt-1.5 block text-[0.6875rem] uppercase tracking-[0.22em] text-charcoal-600 dark:text-white/55">{item.role}</span>
                  </figcaption>
                  {item.rating !== undefined && (
                    <div className="mt-5 flex flex-col items-center sm:mt-8">
                      <span className="font-display text-[2.75rem] font-bold leading-none tracking-[-0.04em] sm:text-6xl">{item.rating.toFixed(1)}</span>
                      <Stars rating={item.rating} />
                    </div>
                  )}
                  <div className="h-7 shrink-0 sm:h-11" />
                  {item.scores?.length ? (
                    <dl className="-mx-5 mt-auto grid grid-cols-4 border-t border-crimson/15 bg-white/45 dark:border-white/10 dark:bg-transparent sm:-mx-14">
                      {item.scores.map((s, i) => (
                        <div
                          key={s.label}
                          className={`px-1 py-4 text-center sm:px-3 sm:py-6 ${i < 3 ? 'border-r border-crimson/15 dark:border-white/10' : ''}`}
                        >
                          <dt className="text-[0.5625rem] uppercase tracking-[0.12em] text-charcoal-600 dark:text-white/50 sm:text-[0.625rem] sm:tracking-[0.22em]">{s.label}</dt>
                          <dd className="mt-1.5 font-display text-lg font-bold tracking-[-0.02em] sm:mt-2 sm:text-2xl">{s.value.toFixed(1)}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : (
                    <div className="h-10 sm:h-14" />
                  )}
                  </div>
                );
              })}
            </div>
          </figure>
        </Reveal>

        {list.length > 1 && (
          <div className="mt-8 flex items-center justify-center gap-6">
            <button type="button" onClick={() => go(-1)} aria-label="Previous testimonial" className={navBtn}>
              <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
            </button>
            <div className="flex items-center gap-2">
              {list.map((_, i) => (
                <button key={i} type="button" onClick={() => setIndex(i)} aria-label={`Go to testimonial ${i + 1}`} className="grid h-11 place-items-center">
                  <span
                    className={`block h-1.5 rounded-full transition-all duration-500 ease-premium ${
                      i === index ? 'w-7 bg-crimson shadow-[0_0_12px_rgba(237,41,71,0.6)]' : 'w-1.5 bg-charcoal-900/20 dark:bg-white/20'
                    }`}
                  />
                </button>
              ))}
            </div>
            <button type="button" onClick={() => go(1)} aria-label="Next testimonial" className={navBtn}>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
