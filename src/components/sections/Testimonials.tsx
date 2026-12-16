import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { ArrowLeft, ArrowRight, Star } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import { PlaceholderChip } from '@/components/ui/Placeholder';
import { testimonials, type Testimonial } from '@/data/testimonials';

type Audience = 'parent' | 'student';
const audienceOf = (t: Testimonial): Audience => t.audience ?? 'student';
const TABS: { id: Audience; label: string }[] = [
  { id: 'parent', label: 'Parent reviews' },
  { id: 'student', label: 'Student reviews' },
];

function Stars({ rating }: { rating: number }) {
  return (
    <span className="mt-3 flex items-center gap-1.5" role="img" aria-label={`${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden
          className={`h-5 w-5 ${n <= Math.round(rating) ? 'fill-crimson text-crimson drop-shadow-[0_0_8px_rgba(237,41,71,0.55)]' : 'text-white/25'}`}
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
    <section className="section-y" aria-labelledby="testimonials-title">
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
          <div aria-hidden className="pointer-events-none absolute -inset-16 -z-10 bg-[radial-gradient(ellipse_at_50%_60%,rgba(237,41,71,0.28),transparent_62%)] blur-2xl" />
          <figure
            tabIndex={0}
            onKeyDown={onKey}
            onPointerDown={onDown}
            onPointerUp={onUp}
            aria-roledescription="carousel"
            aria-label={`${audience === 'parent' ? 'Parent' : 'Student'} review ${index + 1} of ${list.length}`}
            className={`quote-feature relative cursor-grab touch-pan-y select-none overflow-hidden rounded-[1.75rem] text-white outline-none focus-visible:ring-2 focus-visible:ring-crimson active:cursor-grabbing ${
              t.placeholder ? '!border-2 !border-dashed !border-crimson-600/70' : ''
            }`}
          >
            {t.placeholder && <PlaceholderChip className="absolute right-5 top-4" />}
            {/* Every review sits in the same grid cell, so the card keeps the tallest one's height. */}
            <div className="grid">
              {testimonials.map((item, i) => {
                const on = item === t;
                return (
                  <div
                    key={i}
                    aria-hidden={!on}
                    className={`flex flex-col px-6 pt-10 transition-opacity duration-500 ease-premium [grid-area:1/1] sm:px-14 sm:pt-14 ${
                      on ? 'opacity-100' : 'pointer-events-none invisible opacity-0'
                    }`}
                  >
                  <div className="flex justify-center">
                    <span className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 text-[0.625rem] font-semibold uppercase tracking-[0.28em] text-white/75">
                      #{audienceOf(item) === 'parent' ? 'ParentReview' : 'StudentReview'}
                      {item.grade ? ` · Grade ${item.grade}` : ''}
                    </span>
                  </div>
                  <blockquote className="mx-auto mt-7 max-w-2xl text-center text-[1.3rem] font-light leading-snug text-white [text-wrap:pretty] sm:text-[1.75rem]">
                    <span className="text-crimson/80">“</span>
                    {item.quote}
                    <span className="text-crimson/80">”</span>
                  </blockquote>
                  <figcaption className="mt-8 text-center">
                    <span className="block font-display text-xl font-bold uppercase tracking-[-0.01em] sm:text-2xl">{item.name}</span>
                    <span className="mt-1.5 block text-[0.6875rem] uppercase tracking-[0.22em] text-white/55">{item.role}</span>
                  </figcaption>
                  {item.rating !== undefined && (
                    <div className="mt-8 flex flex-col items-center">
                      <span className="font-display text-6xl font-bold tracking-[-0.04em]">{item.rating.toFixed(1)}</span>
                      <Stars rating={item.rating} />
                    </div>
                  )}
                  <div className="h-11 shrink-0" />
                  {item.scores?.length ? (
                    <dl className="-mx-6 mt-auto grid grid-cols-2 border-t border-white/10 sm:-mx-14 sm:grid-cols-4">
                      {item.scores.map((s, i) => (
                        <div
                          key={s.label}
                          className={`px-3 py-5 text-center sm:py-6 ${i % 2 === 0 ? 'border-r border-white/10' : ''} ${i < 2 ? 'border-b border-white/10 sm:border-b-0' : ''} ${
                            i === 1 ? 'sm:border-r' : ''
                          }`}
                        >
                          <dt className="text-[0.625rem] uppercase tracking-[0.22em] text-white/50">{s.label}</dt>
                          <dd className="mt-2 font-display text-2xl font-bold tracking-[-0.02em]">{s.value.toFixed(1)}</dd>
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
