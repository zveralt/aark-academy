import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import { testimonials } from '@/data/content';

export function Testimonials() {
  const [index, setIndex] = useState(0);
  const t = testimonials[index];
  const go = (dir: number) =>
    setIndex((i) => (i + dir + testimonials.length) % testimonials.length);

  const navBtn =
    'grid h-12 w-12 place-items-center rounded-full border border-charcoal-900/15 text-charcoal-700 transition-colors duration-300 hover:border-crimson hover:bg-crimson hover:text-white dark:border-white/15 dark:text-charcoal-200 dark:hover:border-crimson dark:hover:text-white';

  return (
    <section className="section-y">
      <div className="container-x">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
          <Reveal className="flex flex-col lg:col-span-4">
            <span className="eyebrow">Student Voices</span>
            <h2 className="h-section mt-6 !text-4xl sm:!text-5xl">
              Experiences from our{' '}
              <span className="accent-serif text-crimson">learners.</span>
            </h2>
            <p className="caption mt-6 max-w-xs text-charcoal-500 dark:text-charcoal-400">
              The testimonials below are illustrative placeholders and are not
              attributed to real individuals.
            </p>

            <div className="mt-10 flex items-center gap-3 lg:mt-auto">
              <button type="button" onClick={() => go(-1)} aria-label="Previous testimonial" className={navBtn}>
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => go(1)} aria-label="Next testimonial" className={navBtn}>
                <ArrowRight className="h-4 w-4" />
              </button>
              <span className="ml-3 text-[0.8125rem] font-medium tabular-nums tracking-[0.04em] text-charcoal-500 dark:text-charcoal-400">
                <span className="text-charcoal-900 dark:text-white">0{index + 1}</span> / 0
                {testimonials.length}
              </span>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-8" delay={100}>
            <figure
              data-spot
              className="relative rounded-[1.25rem] border border-charcoal-900/10 bg-white p-8 dark:border-white/[0.08] dark:bg-charcoal-800/50 sm:p-12 lg:p-16"
            >
              <span
                aria-hidden
                className="block h-9 select-none font-serif text-[5rem] leading-[0.9] text-crimson sm:h-12 sm:text-[6rem]"
              >
                &ldquo;
              </span>
              <blockquote
                key={index}
                aria-live="polite"
                className="relative mt-4 max-w-[34rem] animate-fade-in font-display text-[1.375rem] font-medium leading-[1.5] tracking-[-0.012em] text-charcoal-900 [text-wrap:balance] dark:text-white/95 sm:mt-6 sm:text-[1.625rem] sm:leading-[1.48]"
              >
                {t.quote}
              </blockquote>
              <figcaption
                key={`c-${index}`}
                className="mt-12 flex animate-fade-in items-center gap-4 border-t border-charcoal-900/10 pt-6 dark:border-white/10"
              >
                <span className="grid h-11 w-11 place-items-center rounded-full bg-charcoal-900 font-display text-sm font-bold text-white dark:bg-white dark:text-charcoal-900">
                  {t.name.charAt(0)}
                </span>
                <span>
                  <span className="block text-[0.9375rem] font-medium text-charcoal-900 dark:text-white">
                    {t.name}
                  </span>
                  <span className="caption block text-charcoal-500 dark:text-charcoal-400">
                    {t.role}
                  </span>
                </span>
              </figcaption>
            </figure>

            <div className="mt-6 flex gap-2">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Show testimonial ${i + 1}`}
                  className="h-6 flex-1"
                >
                  <span
                    className={`block h-px w-full transition-colors duration-500 ${
                      i === index ? 'bg-crimson' : 'bg-charcoal-900/15 dark:bg-white/15'
                    }`}
                  />
                </button>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
