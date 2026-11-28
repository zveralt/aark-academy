import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { useReveal } from '@/hooks/useReveal';

const steps = [
  {
    title: 'Discover Your Course',
    body: 'Browse the live Learn360 catalogue, choose your Cambridge qualification and subject, and open the course that fits your exam session.',
  },
  {
    title: 'Register & Enrol',
    body: 'Create your student account, request enrolment for your selected batch, and keep your course selection through sign-in.',
  },
  {
    title: 'Learn in the Student Portal',
    body: 'Once Learn360 confirms enrolment, continue classes in the learning portal and use the AI Tutor for syllabus-bound practice.',
  },
];

export function StudentJourney() {
  const { ref, visible } = useReveal<HTMLOListElement>({ threshold: 0.35 });

  return (
    <section className="section-y border-y border-charcoal-900/10 bg-white/55 dark:border-white/[0.06] dark:bg-charcoal-800/25">
      <div className="container-x">
        <Reveal className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <span className="eyebrow">Student Journey</span>
            <h2 className="h-section mt-6">
              Three steps from curious{' '}
              <span className="accent-serif text-crimson">to enrolled.</span>
            </h2>
          </div>
          <Button href="/courses" variant="outline">
            Explore courses
          </Button>
        </Reveal>

        <ol
          ref={ref}
          className="relative mt-16 grid grid-cols-1 gap-12 pl-10 md:grid-cols-3 md:gap-8 md:pl-0 lg:mt-24"
        >
          <span
            aria-hidden
            className="absolute bottom-2 left-[0.6875rem] top-2 w-px bg-charcoal-900/15 dark:bg-white/15 md:bottom-auto md:left-0 md:right-0 md:top-[0.6875rem] md:h-px md:w-auto"
          />
          <span
            aria-hidden
            className={`absolute bottom-2 left-[0.6875rem] top-2 w-px origin-top bg-crimson transition-transform duration-[1800ms] ease-premium md:bottom-auto md:left-0 md:right-0 md:top-[0.6875rem] md:h-px md:w-auto md:origin-left ${
              visible ? 'scale-100' : 'max-md:scale-y-0 md:scale-x-0'
            }`}
          />

          {steps.map(({ title, body }, i) => (
            <li
              key={title}
              className={`group relative transition-[opacity,transform] duration-700 ease-premium ${
                visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
              }`}
              style={{ transitionDelay: `${300 + i * 450}ms` }}
            >
              <span
                aria-hidden
                className="absolute -left-10 top-0 grid h-[1.375rem] w-[1.375rem] place-items-center rounded-full border border-crimson bg-offwhite dark:bg-charcoal-900 md:left-0"
              >
                <span className="h-2 w-2 rounded-full bg-crimson transition-transform duration-500 ease-premium group-hover:scale-150" />
              </span>

              <div className="md:pt-12">
                <span className="font-display text-[3.5rem] font-extrabold leading-none tracking-[-0.06em] text-charcoal-900/[0.08] transition-colors duration-500 group-hover:text-crimson/25 dark:text-white/[0.08] lg:text-[5rem]">
                  0{i + 1}
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold tracking-[-0.02em] text-charcoal-900 dark:text-white">
                  <span className="sr-only">Step {i + 1}: </span>
                  {title}
                </h3>
                <p className="mt-3 max-w-xs body-copy text-charcoal-500 dark:text-charcoal-400">
                  {body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
