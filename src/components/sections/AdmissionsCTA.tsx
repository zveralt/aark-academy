import { ArrowRight, PhoneCall } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';

export function AdmissionsCTA() {
  return (
    <section id="admissions" className="py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="relative overflow-hidden rounded-3xl bg-charcoal-900 px-6 py-16 text-center shadow-xl sm:px-12 lg:px-20 lg:py-24">
          {/* Decorative accents */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
          >
            <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-crimson/20 blur-3xl" />
            <div className="absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-crimson/10 blur-3xl" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(237,41,71,0.12),transparent_55%)]" />
          </div>

          <div className="relative">
            <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-crimson-300">
              Admissions 2026
            </p>
            <h2 className="mx-auto mt-4 max-w-3xl font-display text-3xl font-extrabold leading-[1.1] tracking-tight text-white text-balance sm:text-4xl lg:text-5xl">
              Your Next Chapter Starts Here.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-charcoal-300 text-pretty">
              Take the first step toward a structured, flexible and engaging
              online education. Our admissions team is ready to help.
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button href="#admissions" variant="primary">
                Apply Now
              </Button>
              <Button
                href="#contact"
                variant="outline"
                className="border-white/25 text-white hover:border-white hover:text-white"
                icon={
                  <PhoneCall className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                }
              >
                Contact Admissions
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </Button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
