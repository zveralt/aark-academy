import { Reveal } from '@/components/ui/Reveal';
import { PlaceholderChip } from '@/components/ui/Placeholder';
import { testimonials, type Testimonial } from '@/data/testimonials';

function initials(name: string) {
  const words = name.replace(/[[\]().]/g, '').split(/\s+/).filter((w) => w && !/^(mr|mrs|ms)$/i.test(w));
  return (words.slice(0, 2).map((w) => w[0]).join('') || '·').toUpperCase();
}

/** Grid placement: one featured card, then the rest around it. */
function spanFor(i: number, total: number) {
  if (i === 0) return 'md:col-span-2 lg:col-span-7 lg:row-span-2';
  if (i <= 2) return 'lg:col-span-5';
  return total - 3 === 1 ? 'md:col-span-2 lg:col-span-12' : total - 3 === 2 ? 'lg:col-span-6' : 'lg:col-span-4';
}

function Card({ t, featured }: { t: Testimonial; featured: boolean }) {
  const shell = featured
    ? 'quote-feature text-white'
    : 'border border-charcoal-900/10 bg-white text-charcoal-900 shadow-[0_24px_60px_-40px_rgba(16,20,24,0.35)] dark:border-white/[0.08] dark:bg-charcoal-800/50 dark:text-white';
  return (
    <figure
      className={`relative flex h-full flex-col rounded-[1.5rem] p-6 sm:p-8 ${featured ? 'lg:p-12' : ''} ${shell} ${
        t.placeholder ? '!border-2 !border-dashed !border-crimson-600/70' : ''
      }`}
    >
      {t.placeholder && <PlaceholderChip className="absolute -top-2.5 right-6" />}
      <div className="flex items-start justify-between gap-4">
        <span aria-hidden className={`select-none font-serif leading-[0.7] text-crimson ${featured ? 'text-[5.5rem]' : 'text-[3.5rem]'}`}>
          &ldquo;
        </span>
        {t.grade && (
          <span
            className={`inline-flex items-baseline gap-1.5 rounded-full px-3 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.14em] ${
              featured ? 'border border-white/15 bg-white/[0.06] text-white/80' : 'bg-crimson/[0.08] text-crimson-700 dark:bg-crimson/15 dark:text-crimson-300'
            }`}
          >
            Grade
            <span className="accent-serif text-[1.125rem] normal-case tracking-normal text-crimson">{t.grade}</span>
          </span>
        )}
      </div>
      <blockquote
        className={`mt-4 flex-1 accent-serif leading-[1.35] [text-wrap:pretty] ${
          featured ? 'text-[clamp(1.375rem,2.6vw,2.15rem)] text-white' : 'text-[1.1875rem] text-charcoal-900 dark:text-[#EDEDF0]'
        }`}
      >
        {t.quote}
      </blockquote>
      <figcaption
        className={`mt-8 flex items-center gap-3.5 border-t pt-5 ${featured ? 'border-white/10' : 'border-charcoal-900/10 dark:border-white/10'}`}
      >
        <span
          aria-hidden
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#ff5c63,#ED2947_55%,#b41430)] font-display text-[0.8125rem] font-bold text-white shadow-[0_8px_20px_-8px_rgba(237,41,71,0.7)]"
        >
          {initials(t.name)}
        </span>
        <span className="min-w-0">
          <span className={`block text-[0.9375rem] font-semibold ${featured ? 'text-white' : ''}`}>{t.name}</span>
          <span className={`block text-[0.8125rem] ${featured ? 'text-white/60' : 'text-charcoal-600 dark:text-charcoal-400'}`}>{t.role}</span>
        </span>
      </figcaption>
    </figure>
  );
}

export function Testimonials() {
  // Renders while src/data/testimonials.ts has entries; placeholder cards carry the PLACEHOLDER chip.
  if (testimonials.length === 0) return null;

  return (
    <section className="section-y" aria-labelledby="testimonials-title">
      <div className="container-x">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="eyebrow">Student voices</span>
            <h2 id="testimonials-title" className="h-section mt-6 !text-4xl sm:!text-5xl">
              Results, in our students’{' '}
              <span className="accent-serif text-crimson">own words.</span>
            </h2>
          </div>
          <p className="max-w-sm text-[0.9375rem] leading-relaxed text-charcoal-600 dark:text-charcoal-400">
            O Level and A Level students and parents on live classes with Aark.
          </p>
        </Reveal>

        {/* Phones: swipeable row. md+: one featured card with the rest around it. */}
        <ul className="-mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:mt-14 md:mx-0 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-12">
          {testimonials.map((t, i) => (
            <li key={i} className={`w-[86%] shrink-0 snap-center md:w-auto ${spanFor(i, testimonials.length)}`}>
              <Reveal className="h-full" delay={Math.min(i, 4) * 80}>
                <Card t={t} featured={i === 0} />
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
