import { ArrowUpRight } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import { programs } from '@/data/content';

export function Programs() {
  return (
    <section
      id="programs"
      className="bg-white/60 py-20 dark:bg-charcoal-800/30 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="max-w-2xl">
          <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-crimson">
            Programs & Courses
          </p>
          <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-charcoal-900 text-balance dark:text-white sm:text-4xl lg:text-[2.75rem]">
            Find Your Path to Excellence.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-charcoal-500 text-pretty dark:text-charcoal-300">
            Four academic pathways, each designed for clarity, depth and
            measurable progress — taught live online by specialist educators.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {programs.map((program, i) => (
            <Reveal key={program.title} delay={i * 90}>
              <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-charcoal-200/70 bg-offwhite transition-all duration-300 hover:-translate-y-1 hover:border-crimson/30 hover:shadow-xl hover:shadow-charcoal-900/5 dark:border-charcoal-700/60 dark:bg-charcoal-900 dark:hover:border-crimson/40">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={program.image}
                    alt={program.title}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/55 via-charcoal-900/10 to-transparent" />
                  <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[0.6875rem] font-semibold text-charcoal-700 backdrop-blur-sm dark:bg-charcoal-900/80 dark:text-charcoal-200">
                    {program.tag}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-xl font-bold text-charcoal-900 dark:text-white">
                    {program.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-charcoal-500 dark:text-charcoal-300">
                    {program.description}
                  </p>
                  <a
                    href={program.href}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-crimson transition-colors hover:text-crimson-600"
                  >
                    Explore Program
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
