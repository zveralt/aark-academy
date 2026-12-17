import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { FacultyCard } from '@/components/faculty/FacultyCard';
import { LazyFacultyOverlay } from '@/components/faculty/LazyFacultyOverlay';
import { Button } from '@/components/ui/Button';
import { CtaBand } from '@/components/ui/CtaBand';
import { applyHref } from '@/data/courses';
import { Reveal } from '@/components/ui/Reveal';
import { featuredFaculty, type FacultyMember } from '@/data/faculty';
import { useHistoryOverlay } from '@/hooks/useHistoryOverlay';

export function Faculty() {
  const members = featuredFaculty();
  const [active, setActive] = useState<FacultyMember | null>(null);
  const closeProfile = useCallback(() => setActive(null), []);
  const requestClose = useHistoryOverlay(active?.id ?? null, closeProfile);

  useEffect(() => {
    if (!active) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [active, requestClose]);

  return (
    <section id="faculty" className="section-y">
      <div className="container-x">
        <Reveal className="grid grid-cols-1 items-end gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <span className="eyebrow">MEET THE EDUCATORS</span>
            <h2 className="h-section mt-5 sm:mt-6">
              The People Behind Your{' '}
              <span className="accent-serif text-crimson">Progress.</span>
            </h2>
          </div>
          <div className="space-y-5 sm:space-y-6 lg:col-span-5 lg:justify-self-end">
            <p className="lede max-w-md">
              Meet the educators bringing subject expertise, academic guidance and
              a commitment to student development to Aark Academy.
            </p>
            <Button href="/faculty" variant="outline" className="!h-11">
              Meet Our Faculty
            </Button>
          </div>
        </Reveal>

        <div
          className="mt-10 grid grid-cols-2 items-stretch gap-2.5 transition-[opacity] duration-300 sm:mt-14 sm:gap-5 lg:mt-20 lg:grid-cols-4 lg:gap-6 [perspective:1200px]"
          style={{
            opacity: active ? 0.28 : 1,
            pointerEvents: active ? 'none' : 'auto',
          }}
        >
          {members.map((member, i) => (
            <Reveal key={member.id} delay={i * 70} className="h-full min-w-0">
              <FacultyCard
                member={member}
                headingLevel="h3"
                priority={false}
                onOpen={() => setActive(member)}
              />
            </Reveal>
          ))}
        </div>

        <Reveal delay={220} className="mt-8 flex justify-center sm:mt-10 lg:mt-12">
          <Link
            to="/faculty"
            className="group inline-flex min-h-11 items-center gap-2 text-[0.9rem] font-medium text-charcoal-700 transition-colors hover:text-crimson dark:text-charcoal-200 dark:hover:text-crimson-300"
          >
            View full faculty directory
            <ArrowUpRight className="h-4 w-4 transition-transform duration-500 ease-premium group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </Reveal>
      </div>

      <CtaBand
        className="mt-14 sm:mt-20"
        eyebrow="Choose your teacher"
        headline="Learn with these teachers."
        accent="teachers"
        primary={{ label: 'Apply now', href: applyHref() }}
        body="Pick a course and your preferred teacher. Admissions will confirm fees, class times and your place." />

      <LazyFacultyOverlay member={active} onClose={requestClose} />
    </section>
  );
}
