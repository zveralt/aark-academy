import { Users2, Laptop2, BookMarked, HeartHandshake } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';

const reasons = [
  {
    icon: Users2,
    title: 'Experienced Faculty',
    body: 'Learn from subject specialists with years of Cambridge and local-board teaching expertise.',
  },
  {
    icon: Laptop2,
    title: 'Flexible Online Learning',
    body: 'Live classes and recorded sessions that fit around your schedule, from anywhere in Pakistan.',
  },
  {
    icon: BookMarked,
    title: 'Structured Academic Programs',
    body: 'Clear, well-paced curricula with measurable milestones so progress is always visible.',
  },
  {
    icon: HeartHandshake,
    title: 'Student-Focused Teaching',
    body: 'Small-group attention and personalised mentoring that puts each learner’s goals first.',
  },
];

export function WhyChooseAark() {
  return (
    <section className="py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-crimson">
            Why Choose Aark
          </p>
          <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-charcoal-900 text-balance dark:text-white sm:text-4xl lg:text-[2.75rem]">
            Built for outcomes that matter.
          </h2>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {reasons.map(({ icon: Icon, title, body }, i) => (
            <Reveal key={title} delay={i * 90}>
              <div className="group relative h-full overflow-hidden rounded-2xl border border-charcoal-200/70 bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-charcoal-900/5 dark:border-charcoal-700/60 dark:bg-charcoal-900">
                <span className="absolute right-0 top-0 h-20 w-20 translate-x-8 -translate-y-8 rounded-full bg-crimson/5 transition-transform duration-500 group-hover:translate-x-0 group-hover:-translate-y-0" />
                <span className="relative grid h-12 w-12 place-items-center rounded-xl bg-crimson/10 text-crimson">
                  <Icon className="h-5.5 w-5.5" />
                </span>
                <h3 className="relative mt-5 font-display text-lg font-bold text-charcoal-900 dark:text-white">
                  {title}
                </h3>
                <p className="relative mt-2.5 text-sm leading-relaxed text-charcoal-500 dark:text-charcoal-300">
                  {body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
