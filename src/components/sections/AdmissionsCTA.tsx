import { PhoneCall } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { SIGNUP_HREF } from '@/data/lms';

export function AdmissionsCTA() {
  return (
    <section id="admissions" className="pb-24 sm:pb-28 lg:pb-36">
      <div className="container-x">
        <Reveal className="grain relative isolate overflow-hidden rounded-[1.5rem] bg-crimson-600 px-7 py-16 text-white sm:px-12 sm:py-20 lg:px-20 lg:py-28">
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute -right-24 -top-24 h-[28rem] w-[28rem] rounded-full border border-white/15" />
            <div className="absolute -right-4 -top-4 h-[18rem] w-[18rem] rounded-full border border-white/10" />
            <div className="absolute -bottom-40 -left-20 h-[26rem] w-[26rem] rounded-full bg-crimson-800/40 blur-[100px]" />
          </div>

          <div className="grid grid-cols-1 items-end gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-8">
              <span className="inline-flex items-center gap-3 label-caps text-white">
                <span className="h-px w-8 bg-white/70" />
                Admissions 2026
              </span>
              <h2 className="mt-6 font-display text-[2.5rem] font-bold leading-[1] tracking-[-0.04em] text-balance sm:text-6xl lg:text-[4.75rem]">
                Your next chapter{' '}
                <span className="accent-serif">starts here.</span>
              </h2>
            </div>
            <div className="lg:col-span-4">
              <p className="max-w-sm text-lede text-white">
                Take the first step toward a structured, flexible and engaging
                online education. Our admissions team is ready to help.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                <Button href={SIGNUP_HREF} variant="secondary">
                  Create account
                </Button>
                <Button
                  href="/contact?topic=admissions"
                  variant="inverse"
                  icon={<PhoneCall className="h-4 w-4" />}
                >
                  Contact Admissions
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
