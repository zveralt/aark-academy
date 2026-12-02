import { Button } from '@/components/ui/Button';
import { ResponsiveImage } from '@/components/ui/ResponsiveImage';
import { Reveal } from '@/components/ui/Reveal';

const points = [
  {
    title: 'Live, interactive online classrooms',
    body: 'Real-time lessons where students ask, discuss and work through problems with their teacher.',
  },
  {
    title: 'Personalised mentoring for every student',
    body: 'Guidance that tracks progress and adapts to each learner’s goals and pace.',
  },
  {
    title: 'Cambridge-aligned academic pathways',
    body: 'O Level, IGCSE and AS & A Level programmes structured around the syllabus and its assessments.',
  },
];

export function About({ headingLevel = 'h2' }: { headingLevel?: 'h1' | 'h2' }) {
  const Heading = headingLevel;
  return (
    <section id="about" className="section-y">
      <div className="container-x">
        <div className="grid grid-cols-1 gap-y-10 lg:grid-cols-12 lg:gap-x-10">
          <Reveal className="lg:col-span-3">
            <span className="eyebrow">About Aark</span>
          </Reveal>
          <Reveal className="lg:col-span-9" delay={80}>
            <Heading className="h-section max-w-4xl">
              Redefining how Pakistan{' '}
              <span className="accent-serif text-crimson">learns.</span>
            </Heading>
            <p className="mt-8 max-w-3xl font-display text-xl font-medium leading-[1.55] tracking-[-0.01em] text-charcoal-700 text-pretty dark:text-charcoal-200 sm:text-2xl">
              Aark Academy is a comprehensive online educational institution for Cambridge
              O Level, IGCSE and AS & A Level learners. We combine experienced educators,
              structured academic programmes across subjects and flexible digital classrooms —
              so learning fits around life, not the other way around.
            </p>
          </Reveal>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-12 lg:mt-24 lg:grid-cols-12 lg:gap-10">
          <Reveal className="relative lg:col-span-7">
            <figure className="group overflow-hidden rounded-[1.25rem] bg-charcoal-200 dark:bg-charcoal-800">
              <ResponsiveImage
                name="about"
                widths={[480, 800, 1200]}
                fallback={800}
                sizes="(min-width: 1280px) 700px, (min-width: 1024px) 56vw, calc(100vw - 2.5rem)"
                width={1200}
                height={900}
                alt="Teacher guiding a student through a lesson"
                className="img-zoom aspect-[4/3] w-full object-cover lg:aspect-[7/6]"
              />
            </figure>
          </Reveal>

          <Reveal className="flex flex-col lg:col-span-5 lg:pl-6 lg:pt-24" delay={120}>
            <ol className="border-t border-charcoal-900/10 dark:border-white/10">
              {points.map((p, i) => (
                <li
                  key={p.title}
                  className="group grid grid-cols-[2.5rem_1fr] gap-x-2 border-b border-charcoal-900/10 py-7 dark:border-white/10"
                >
                  <span className="pt-0.5 text-xs font-semibold tabular-nums tracking-[0.04em] text-crimson-600 dark:text-crimson-400">
                    0{i + 1}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-charcoal-900 transition-colors duration-300 group-hover:text-crimson dark:text-white dark:group-hover:text-crimson-300">
                      {p.title}
                    </h3>
                    <p className="mt-2 body-copy text-charcoal-600 dark:text-charcoal-400">
                      {p.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-10">
              <Button href="/courses" variant="secondary">
                Learn More<span className="sr-only"> about our courses</span>
              </Button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
