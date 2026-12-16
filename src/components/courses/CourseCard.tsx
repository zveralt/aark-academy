import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { PortraitPlaceholder } from '@/components/faculty/PortraitPlaceholder';
import { applyHref, formatFee, type Course } from '@/data/courses';
import type { FacultyMember } from '@/data/faculty';

/** Small round teacher photo, or initials until a photo is supplied. */
export function TeacherAvatar({ member, className = 'h-9 w-9' }: { member: FacultyMember; className?: string }) {
  return (
    <span className={`relative inline-block shrink-0 overflow-hidden rounded-full bg-[#0f1b33] ring-2 ring-white dark:ring-charcoal-900 ${className}`}>
      {member.image ? (
        <img src={member.image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover object-top" />
      ) : (
        <PortraitPlaceholder name={member.name} small />
      )}
    </span>
  );
}

export function CourseCard({ course }: { course: Course }) {
  const shown = course.teachers.slice(0, 4);
  return (
    <article className="relative flex h-full flex-col rounded-[1.35rem] border border-charcoal-900/10 bg-white p-6 shadow-[0_20px_50px_-36px_rgba(17,24,39,0.35)] transition-[border-color,box-shadow,transform] duration-300 hover:border-crimson/35 hover:shadow-[0_24px_60px_-34px_rgba(237,41,71,0.4)] motion-safe:hover:-translate-y-0.5 dark:border-white/10 dark:bg-charcoal-900">
      <div className="flex items-center justify-between gap-3">
        <span className="rounded-full bg-crimson-50 px-3 py-1 text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-crimson-700 dark:bg-crimson-500/15 dark:text-crimson-200">
          {course.levelTag}
        </span>
        {course.syllabusCode && (
          <span className="text-[0.8125rem] font-medium tabular-nums text-charcoal-500 dark:text-charcoal-400">{course.syllabusCode}</span>
        )}
      </div>
      <h2 className="mt-5 font-display text-2xl font-semibold tracking-[-0.02em] text-charcoal-900 dark:text-white">
        <Link to={course.href} className="after:absolute after:inset-0 after:rounded-[1.35rem] focus-visible:outline-none">
          {course.subject}
        </Link>
      </h2>
      <p className="mt-2 line-clamp-3 text-[0.9375rem] leading-relaxed text-charcoal-600 dark:text-charcoal-300">{course.description}</p>

      <div className="mt-5 flex items-center gap-3">
        <span className="flex -space-x-2.5" aria-hidden>
          {shown.map((member) => (
            <TeacherAvatar key={member.id} member={member} />
          ))}
        </span>
        <span className="text-[0.875rem] text-charcoal-600 dark:text-charcoal-300">
          {course.teachers.length} {course.teachers.length === 1 ? 'teacher' : 'teachers'}
        </span>
      </div>

      <div className="mt-auto flex items-end justify-between gap-3 pt-6">
        <p>
          <span className="block font-display text-xl font-bold tabular-nums text-charcoal-900 dark:text-white">{formatFee(course.fee)}</span>
          <span className="text-[0.8125rem] text-charcoal-500 dark:text-charcoal-400">per subject</span>
        </p>
        <div className="relative z-[1] flex items-center gap-2">
          <Link
            to={applyHref({ level: course.level, subject: course.subject })}
            className="inline-flex min-h-10 items-center rounded-full bg-crimson-600 px-4 text-[0.8125rem] font-semibold text-white transition hover:bg-[linear-gradient(135deg,#ed2947,#b41430_60%,#93152e)] motion-safe:hover:-translate-y-0.5"
          >
            Apply now<span className="sr-only"> for {course.levelLabel} {course.subject}</span>
          </Link>
          <ArrowUpRight aria-hidden className="h-5 w-5 text-charcoal-400" />
        </div>
      </div>
    </article>
  );
}
