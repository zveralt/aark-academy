import { ArrowRight, GraduationCap, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function Hero() {
  return (
    <section
      id="home"
      className="relative overflow-hidden pt-28 pb-16 sm:pt-32 lg:pt-40 lg:pb-24"
    >
      {/* Ambient background accents */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute -right-32 -top-24 h-96 w-96 rounded-full bg-crimson/10 blur-3xl dark:bg-crimson/15" />
        <div className="absolute -left-40 top-40 h-80 w-80 rounded-full bg-charcoal-200/40 blur-3xl dark:bg-charcoal-700/20" />
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16">
        {/* Left: copy */}
        <div className="lg:col-span-6">
          <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-crimson/30 bg-crimson/5 px-4 py-1.5 text-xs font-semibold text-crimson">
            <Sparkles className="h-3.5 w-3.5" />
            Admissions open for 2026 intake
          </div>

          <h1
            className="animate-fade-up mt-6 font-display text-4xl font-extrabold leading-[1.05] tracking-tightest text-charcoal-900 text-balance dark:text-white sm:text-5xl lg:text-6xl"
            style={{ animationDelay: '80ms' }}
          >
            Education Without{' '}
            <span className="relative whitespace-nowrap text-crimson">
              Boundaries
              <svg
                className="absolute -bottom-1.5 left-0 w-full text-crimson/40"
                viewBox="0 0 300 12"
                fill="none"
                preserveAspectRatio="none"
                aria-hidden
              >
                <path
                  d="M2 9C70 3 230 3 298 9"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            .
          </h1>

          <p
            className="animate-fade-up mt-6 max-w-xl text-lg leading-relaxed text-charcoal-500 text-pretty dark:text-charcoal-300"
            style={{ animationDelay: '160ms' }}
          >
            Empowering students across Pakistan with accessible, engaging and
            high-quality{' '}
            <span className="font-semibold text-charcoal-700 dark:text-white">
              online education
            </span>
            .
          </p>

          <div
            className="animate-fade-up mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
            style={{ animationDelay: '240ms' }}
          >
            <Button href="#programs" variant="primary">
              Explore Programs
            </Button>
            <Button href="#portal" variant="outline" icon={null}>
              Student Portal
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Button>
          </div>

          <div
            className="animate-fade-up mt-10 flex items-center gap-4 text-sm text-charcoal-400 dark:text-charcoal-400"
            style={{ animationDelay: '320ms' }}
          >
            <div className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-crimson" />
              <span>Cambridge-aligned curriculum</span>
            </div>
            <span className="h-4 w-px bg-charcoal-300 dark:bg-charcoal-700" />
            <div>Live & flexible online classes</div>
          </div>
        </div>

        {/* Right: image composition */}
        <div className="lg:col-span-6">
          <div
            className="animate-fade-up relative"
            style={{ animationDelay: '200ms' }}
          >
            <div className="relative overflow-hidden rounded-3xl shadow-2xl shadow-charcoal-900/20 ring-1 ring-charcoal-900/5">
              <img
                src="https://images.pexels.com/photos/7972959/pexels-photo-7972959.jpeg?auto=compress&cs=tinysrgb&h=900&w=1200"
                alt="Students engaged in online learning"
                className="aspect-[5/4] w-full object-cover"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/40 via-transparent to-transparent" />
            </div>

            {/* Floating admissions card */}
            <div className="absolute -bottom-6 -left-2 w-64 rounded-2xl border border-charcoal-200/70 bg-white/95 p-4 shadow-xl backdrop-blur-sm dark:border-charcoal-700/60 dark:bg-charcoal-800/95 sm:-left-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-crimson">
                Admissions 2026
              </p>
              <p className="mt-1 text-sm font-medium text-charcoal-700 dark:text-charcoal-200">
                Limited seats available. Early applications close soon.
              </p>
              <a
                href="#admissions"
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-charcoal-900 transition-colors hover:text-crimson dark:text-white dark:hover:text-crimson-300"
              >
                Apply now
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>

            {/* Floating stat chip */}
            <div className="absolute -right-2 top-6 hidden rounded-2xl border border-charcoal-200/70 bg-white/95 px-4 py-3 shadow-xl backdrop-blur-sm dark:border-charcoal-700/60 dark:bg-charcoal-800/95 sm:block">
              <p className="font-display text-2xl font-extrabold text-charcoal-900 dark:text-white">
                100%
              </p>
              <p className="text-xs text-charcoal-500 dark:text-charcoal-300">
                Online-first delivery
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
