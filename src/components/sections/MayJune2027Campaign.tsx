import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';

export function MayJune2027Campaign() {
  return (
    <section aria-labelledby="mj2027-headline" className="relative py-20 sm:py-24 lg:py-28">
      <div className="container-x">
        <Reveal className="relative isolate overflow-hidden rounded-[1.75rem] border border-crimson-400/20 bg-[linear-gradient(135deg,#7a162c,#93152e_55%,#b41430)] text-white shadow-[0_40px_120px_-60px_rgba(8,12,24,0.9)]">
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(30,77,140,0.35),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(237,41,71,0.22),transparent_50%)]" />
            <div className="absolute -right-16 top-1/2 h-[28rem] w-[28rem] -translate-y-1/2 rounded-full border border-white/10" />
            <div className="absolute -right-4 top-1/2 h-[18rem] w-[18rem] -translate-y-1/2 rounded-full border border-crimson/30" />
            <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-crimson/60 to-transparent" />
          </div>

          <div className="grid gap-10 px-7 py-14 sm:px-12 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-16 lg:py-20">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/5 px-4 py-2 backdrop-blur-sm">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-crimson" />
                <span className="text-[0.75rem] font-semibold uppercase tracking-[0.18em] text-white/85">
                  Cambridge examination session · May/June 2027
                </span>
              </div>
              <h2
                id="mj2027-headline"
                className="mt-8 max-w-3xl font-display text-[2.35rem] font-bold leading-[1.05] tracking-[-0.045em] text-balance sm:text-5xl lg:text-[3.75rem]"
              >
                Prepare for May/June 2027 with{' '}
                <span className="accent-serif text-crimson-200">Aark Academy.</span>
              </h2>
              <p className="mt-6 max-w-2xl text-lede text-white/75">
                Get structured academic support, explore our Cambridge programmes and take the next step towards your examinations — across O Level, IGCSE and AS & A Level subjects.
              </p>
            </div>

            <div className="flex flex-col justify-end gap-5 lg:col-span-4">
              <Button href="/courses?session=mj2027" className="w-full sm:w-auto lg:w-full">
                Explore Courses
              </Button>
              <Link
                to="/courses"
                className="group inline-flex min-h-11 items-center justify-center gap-2 self-center text-[0.875rem] font-medium text-white/70 transition-colors hover:text-white"
              >
                Browse all programmes
                <ArrowUpRight className="h-4 w-4 transition-transform duration-500 ease-premium group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
