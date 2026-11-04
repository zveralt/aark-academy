import { Compass, FileCheck2, PlayCircle } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';

const steps = [
  {
    icon: Compass,
    title: 'Explore Your Program',
    body: 'Browse our academic pathways and find the one that matches your goals and grade level.',
  },
  {
    icon: FileCheck2,
    title: 'Complete Enrollment',
    body: 'Submit your application online and complete a simple, guided enrollment process.',
  },
  {
    icon: PlayCircle,
    title: 'Start Learning',
    body: 'Join live classes, access your dashboard and begin your journey with expert educators.',
  },
];

export function HowItWorks() {
  return (
    <section className="py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-crimson">
            How It Works
          </p>
          <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-charcoal-900 text-balance dark:text-white sm:text-4xl lg:text-[2.75rem]">
            Three simple steps to get started.
          </h2>
        </Reveal>

        <div className="relative mt-14 lg:mt-20">
          {/* Connector line (desktop) */}
          <div
            aria-hidden
            className="absolute left-0 right-0 top-8 hidden h-px bg-gradient-to-r from-transparent via-charcoal-300 to-transparent dark:via-charcoal-700 lg:block"
          />

          <div className="grid grid-cols-1 gap-10 sm:grid-cols-3 sm:gap-8">
            {steps.map(({ icon: Icon, title, body }, i) => (
              <Reveal key={title} delay={i * 120} className="relative text-center">
                <div className="relative mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-charcoal-200 bg-offwhite text-crimson shadow-sm dark:border-charcoal-700 dark:bg-charcoal-900">
                  <Icon className="h-7 w-7" />
                  <span className="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-crimson text-xs font-bold text-white">
                    {i + 1}
                  </span>
                </div>
                <h3 className="mt-6 font-display text-lg font-bold text-charcoal-900 dark:text-white">
                  {title}
                </h3>
                <p className="mx-auto mt-2.5 max-w-xs text-sm leading-relaxed text-charcoal-500 dark:text-charcoal-300">
                  {body}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
