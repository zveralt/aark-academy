import { ArrowUpRight } from 'lucide-react';
import { ResponsiveImage } from '@/components/ui/ResponsiveImage';
import { Button } from '@/components/ui/Button';

const meta = ['O Level · IGCSE · AS & A Level', 'Live & flexible online classes'];

export function Hero() {
  return (
    <section id="home" className="relative overflow-hidden pb-20 pt-32 sm:pt-36 lg:pb-28 lg:pt-40">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute right-[-10%] top-[-20%] h-[38rem] w-[38rem] rounded-full bg-crimson/[0.07] blur-[120px] dark:bg-crimson/[0.12]" />
      </div>

      <div className="container-x">
        <div className="animate-fade-up flex flex-wrap items-center justify-between gap-4 border-b border-charcoal-900/10 pb-6 dark:border-white/10">
          <span className="eyebrow">Online Academy · Pakistan</span>
          <a
            href="#admissions"
            className="group -my-3 inline-flex min-h-11 items-center gap-2.5 text-[0.8125rem] font-medium text-charcoal-700 dark:text-charcoal-200"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-crimson opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-crimson" />
            </span>
            <span className="link-underline">Admissions open for the 2026 intake</span>
          </a>
        </div>

        <h1
          className="animate-fade-up mt-10 font-display text-[clamp(3.1rem,9.4vw,9.25rem)] font-extrabold leading-[0.92] tracking-[-0.055em] text-charcoal-900 dark:text-white sm:mt-14"
          style={{ animationDelay: '80ms' }}
        >
          Education
          <br />
          without{' '}
          <span className="accent-serif text-[1.06em] text-crimson">boundaries.</span>
        </h1>

        <div className="mt-12 grid grid-cols-1 gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-10">
          <div
            className="animate-fade-up flex flex-col lg:col-span-4 lg:pr-6"
            style={{ animationDelay: '180ms' }}
          >
            <p className="lede max-w-md">
              Structured online education for Cambridge O Level, IGCSE and AS & A Level
              students — academic programmes designed to build strong foundations and
              prepare learners confidently for their examinations.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button href="/courses">Explore Programs</Button>
              <Button href="/#find-your-pathway" variant="outline">
                Find your pathway
              </Button>
            </div>

            <ul className="mt-12 border-t border-charcoal-900/10 dark:border-white/10 lg:mt-auto">
              {meta.map((item, i) => (
                <li
                  key={item}
                  className="flex items-center gap-4 border-b border-charcoal-900/10 py-4 text-[0.875rem] font-medium text-charcoal-700 dark:border-white/10 dark:text-charcoal-200"
                >
                  <span className="text-xs font-semibold tabular-nums tracking-[0.04em] text-crimson-600 dark:text-crimson-400">
                    0{i + 1}
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div
            className="animate-fade-up relative lg:col-span-8"
            style={{ animationDelay: '260ms' }}
          >
            <figure className="group relative overflow-hidden rounded-[1.25rem] bg-charcoal-200 dark:bg-charcoal-800">
              <ResponsiveImage
                name="hero"
                widths={[480, 800, 1200, 1600]}
                fallback={800}
                sizes="(min-width: 1280px) 800px, (min-width: 1024px) 64vw, calc(100vw - 2.5rem)"
                width={1600}
                height={1000}
                priority
                alt="Student attending a live online class at home"
                className="img-zoom aspect-[4/3] w-full object-cover sm:aspect-[16/10]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/60 via-charcoal-900/0 to-transparent" />
              <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-5 text-white sm:p-8">
                <span className="caption max-w-[16rem] text-white/85">
                  Live, interactive classrooms — delivered online, wherever you study.
                </span>
                <span className="hidden label-caps text-white/70 sm:block">
                  O Level · IGCSE · AS & A Level
                </span>
              </figcaption>
            </figure>

            <a
              href="#admissions"
              className="group absolute -top-6 right-5 hidden w-64 rounded-2xl bg-charcoal-900 p-6 text-white shadow-[0_30px_60px_-25px_rgba(16,20,24,0.55)] ring-1 ring-white/10 transition-transform duration-500 ease-premium hover:-translate-y-1 dark:bg-charcoal-800 sm:block lg:-left-10 lg:right-auto lg:top-10"
            >
              <span className="flex items-center justify-between">
                <span className="label-caps text-crimson-300">Admissions 2026</span>
                <ArrowUpRight className="h-4 w-4 text-white/60 transition-transform duration-500 ease-premium group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
              </span>
              <span className="mt-4 block font-display text-lg font-semibold leading-snug tracking-tight">
                Applications for the 2026 intake are open.
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
