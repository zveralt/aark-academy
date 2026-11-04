import { Quote, Star } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import { testimonials } from '@/data/content';

export function Testimonials() {
  return (
    <section className="bg-white/60 py-20 dark:bg-charcoal-800/30 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-crimson">
            Student Voices
          </p>
          <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-charcoal-900 text-balance dark:text-white sm:text-4xl lg:text-[2.75rem]">
            Experiences from our learners.
          </h2>
          <p className="mt-4 text-sm text-charcoal-400 dark:text-charcoal-500">
            The testimonials below are illustrative placeholders and are not
            attributed to real individuals.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:mt-16 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal key={i} delay={i * 110}>
              <figure className="relative flex h-full flex-col rounded-2xl border border-charcoal-200/70 bg-offwhite p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-charcoal-900/5 dark:border-charcoal-700/60 dark:bg-charcoal-900">
                <Quote className="h-8 w-8 text-crimson/30" />
                <div className="mt-3 flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star
                      key={s}
                      className="h-4 w-4 fill-crimson text-crimson"
                    />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-[0.95rem] leading-relaxed text-charcoal-700 text-pretty dark:text-charcoal-200">
                  “{t.quote}”
                </blockquote>
                <figcaption className="mt-6 border-t border-charcoal-200/70 pt-5 dark:border-charcoal-700/60">
                  <p className="font-display text-sm font-bold text-charcoal-900 dark:text-white">
                    {t.name}
                  </p>
                  <p className="mt-0.5 text-xs text-charcoal-500 dark:text-charcoal-400">
                    {t.role}
                  </p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
