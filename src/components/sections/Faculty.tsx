import { Linkedin } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import { Button } from '@/components/ui/Button';
import { faculty } from '@/data/content';

export function Faculty() {
  return (
    <section
      id="faculty"
      className="bg-white/60 py-20 dark:bg-charcoal-800/30 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-crimson">
              Faculty Showcase
            </p>
            <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-charcoal-900 text-balance dark:text-white sm:text-4xl lg:text-[2.75rem]">
              Educators who lead with expertise.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-charcoal-500 dark:text-charcoal-300">
            A glimpse of the subject specialists guiding our students. Meet the
            full faculty during admissions.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {faculty.map((member, i) => (
            <Reveal key={member.name} delay={i * 90}>
              <article className="group h-full overflow-hidden rounded-2xl border border-charcoal-200/70 bg-offwhite transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-charcoal-900/5 dark:border-charcoal-700/60 dark:bg-charcoal-900">
                <div className="relative aspect-[4/5] overflow-hidden">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/70 via-charcoal-900/10 to-transparent opacity-90" />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <h3 className="font-display text-lg font-bold text-white">
                      {member.name}
                    </h3>
                    <p className="mt-1 text-sm text-charcoal-200">
                      {member.subject}
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-crimson">
                        <Linkedin className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
