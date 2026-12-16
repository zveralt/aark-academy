import { Button } from '@/components/ui/Button';
import { applyHref } from '@/data/courses';
import type { FacultyLevel } from '@/data/faculty';

type ApplyBandProps = {
  title?: string;
  body?: string;
  level?: FacultyLevel;
  subject?: string;
  teacher?: string;
  className?: string;
};

/** Closing "Apply now" call to action: a crimson-tinted surface that works in both themes. */
export function ApplyBand({
  title = 'Ready to start?',
  body = 'Tell us your level, subject and preferred teacher. Admissions will get back to you with fees, class times and next steps.',
  level,
  subject,
  teacher,
  className = '',
}: ApplyBandProps) {
  return (
    <section className={`container-x ${className}`} aria-label="Apply now">
      <div className="flex flex-col items-start gap-6 rounded-[1.5rem] border border-crimson-600/20 bg-crimson-50 p-7 dark:border-crimson-400/20 dark:bg-[#2a1219] sm:p-10 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-charcoal-900 dark:text-white sm:text-3xl">{title}</h2>
          <p className="mt-3 text-[1rem] leading-relaxed text-charcoal-700 dark:text-charcoal-200">{body}</p>
        </div>
        <Button href={applyHref({ level, subject, teacher })}>Apply now</Button>
      </div>
    </section>
  );
}
