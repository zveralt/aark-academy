import { Reveal } from '@/components/ui/Reveal';
import { faculty } from '@/data/content';

export function Faculty() {
  return (
    <section id="faculty" className="section-y">
      <div className="container-x">
        <Reveal className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <span className="eyebrow">Faculty Showcase</span>
            <h2 className="h-section mt-6">
              Educators who lead with{' '}
              <span className="accent-serif text-crimson">expertise.</span>
            </h2>
          </div>
          <p className="lede max-w-sm lg:col-span-5 lg:justify-self-end">
            A glimpse of the subject specialists guiding our students. Names and
            subjects only — qualifications are listed once Aark confirms them.
          </p>
        </Reveal>

        <div className="mt-16 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:mt-24 lg:grid-cols-4">
          {faculty.map((member, i) => (
            <Reveal key={member.name} delay={i * 90} className={i % 2 === 1 ? 'lg:mt-20' : ''}>
              <article className="group">
                <div className="flex items-center justify-between border-b border-charcoal-900/15 pb-3 dark:border-white/15">
                  <span className="label-caps text-crimson">{member.department}</span>
                  <span className="text-[0.6875rem] font-medium tabular-nums tracking-[0.04em] text-charcoal-400">
                    0{i + 1} / 0{faculty.length}
                  </span>
                </div>

                <div
                  data-spot="light"
                  className="relative mt-4 overflow-hidden rounded-[0.5rem] bg-charcoal-200 dark:bg-charcoal-800"
                >
                  <img
                    src={member.image}
                    alt={`Portrait of ${member.name}`}
                    className="aspect-[4/5] w-full object-cover grayscale-[40%] transition-[filter,transform] duration-[1200ms] ease-premium group-hover:scale-[1.045] group-hover:grayscale-0"
                    loading="lazy"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal-950/45 via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
                  <span className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-crimson transition-transform duration-700 ease-premium group-hover:scale-x-100" />
                </div>

                <h3 className="mt-5 font-display text-base font-semibold tracking-[-0.02em] text-charcoal-900 dark:text-white sm:text-xl">
                  {member.name}
                </h3>
                <p className="caption mt-1 text-charcoal-500 dark:text-charcoal-400 sm:text-[0.875rem]">
                  {member.subject}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
