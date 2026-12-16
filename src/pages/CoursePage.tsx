import { useEffect } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ApplyBand } from '@/components/sections/ApplyBand';
import { PortraitPlaceholder } from '@/components/faculty/PortraitPlaceholder';
import { Button } from '@/components/ui/Button';
import {
  applyHref,
  courseDetail,
  DAY_LABEL,
  findCourse,
  formatFee,
  formatTime,
  TBA,
} from '@/data/courses';
import { teacherPath } from '@/data/faculty';
import { flyerFees } from '@/data/fees';
import { LMS_LOGIN } from '@/data/lms';

const firstName = (name: string) => name.replace(/^(Dr\.|M\.)\s+/, '').split(/\s+/)[0];

export function CoursePage() {
  const { level, subject } = useParams();
  const [params] = useSearchParams();
  const course = findCourse(level, subject);
  const picked = params.get('teacher');

  useEffect(() => {
    if (course) document.title = `${course.levelLabel} ${course.subject} — Aark Academy`;
  }, [course]);

  useEffect(() => {
    if (picked) document.getElementById(`teacher-${picked}`)?.scrollIntoView({ block: 'center' });
  }, [picked]);

  if (!course) return <Navigate to="/courses" replace />;
  const detail = courseDetail(course);

  return (
    <div className="pb-[calc(6rem+env(safe-area-inset-bottom))] pt-32 sm:pb-28 sm:pt-40 lg:pt-44">
      <header className="container-x">
        <Link
          to={`/courses?level=${course.levelSlug}`}
          className="inline-flex min-h-11 items-center gap-2 text-[0.875rem] font-medium text-charcoal-600 hover:text-crimson dark:text-charcoal-300"
        >
          <ArrowLeft aria-hidden className="h-4 w-4" /> All {course.levelLabel} courses
        </Link>
        <p className="mt-4 flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-crimson-50 px-3 py-1 text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-crimson-700 dark:bg-crimson-500/15 dark:text-crimson-200">
            {course.levelTag}
          </span>
          {course.syllabusCode && (
            <span className="text-[0.875rem] font-medium text-charcoal-500 dark:text-charcoal-400">Syllabus {course.syllabusCode}</span>
          )}
        </p>
        <h1 className="h-section mt-4 max-w-4xl">
          {course.levelLabel} <span className="accent-serif text-crimson">{course.subject}</span>
        </h1>
        <p className="lede mt-5 max-w-3xl">{detail?.detailOverview ?? course.description}</p>
        {detail?.detailBody.map((para) => (
          <p key={para} className="mt-4 max-w-3xl body-copy text-charcoal-600 dark:text-charcoal-300">
            {para}
          </p>
        ))}
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Button href={applyHref({ level: course.level, subject: course.subject, teacher: picked ?? undefined })}>Apply now</Button>
          <a href={LMS_LOGIN} className="inline-flex min-h-11 items-center text-[0.9375rem] font-medium text-charcoal-700 underline-offset-4 hover:text-crimson hover:underline dark:text-charcoal-200">
            Already a student? Log in to Aark Portal
          </a>
        </div>
      </header>

      <section className="container-x mt-12 grid gap-5 md:grid-cols-2" aria-label="Fee and schedule">
        <div className="rounded-[1.35rem] border border-crimson-600/15 bg-white p-6 dark:border-crimson-400/15 dark:bg-charcoal-900">
          <h2 className="text-[0.8125rem] font-semibold uppercase tracking-[0.14em] text-charcoal-600 dark:text-charcoal-300">Fee</h2>
          <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
            <span className="font-display text-[2.25rem] font-extrabold tabular-nums text-charcoal-900 dark:text-white">{formatFee(course.fee)}</span>
            <span className="text-[0.9375rem] text-charcoal-600 dark:text-charcoal-300">per subject</span>
          </p>
          <p className="mt-3 text-[0.9375rem] text-charcoal-700 dark:text-charcoal-200">
            Registration {formatFee({ min: flyerFees.registration })}, one-time.
          </p>
          <p className="mt-1 text-[0.875rem] text-charcoal-600 dark:text-charcoal-300">{flyerFees.discountNote}</p>
        </div>
        <div className="rounded-[1.35rem] border border-crimson-600/15 bg-white p-6 dark:border-crimson-400/15 dark:bg-charcoal-900">
          <h2 className="text-[0.8125rem] font-semibold uppercase tracking-[0.14em] text-charcoal-600 dark:text-charcoal-300">Schedule</h2>
          {course.schedule.length ? (
            <ul className="mt-3 space-y-1.5">
              {course.schedule.map((slot) => (
                <li key={`${slot.day}-${slot.start}`} className="flex justify-between gap-4 text-[0.9375rem] text-charcoal-800 dark:text-charcoal-100">
                  <span className="font-semibold">{DAY_LABEL[slot.day]}</span>
                  <span className="tabular-nums">
                    {formatTime(slot.start)} – {formatTime(slot.end)} (PKT)
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 font-display text-2xl font-bold text-charcoal-900 dark:text-white">{TBA}</p>
          )}
        </div>
      </section>

      <section className="container-x mt-14" aria-labelledby="choose-teacher">
        <h2 id="choose-teacher" className="font-display text-2xl font-semibold tracking-[-0.02em] text-charcoal-900 dark:text-white sm:text-3xl">
          Choose your teacher
        </h2>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {course.teachers.map((member) => {
            const selected = member.slug === picked;
            return (
              <article
                key={member.id}
                id={`teacher-${member.slug}`}
                aria-current={selected ? 'true' : undefined}
                className={`flex flex-col overflow-hidden rounded-[1.25rem] border bg-white dark:bg-charcoal-900 ${
                  selected
                    ? 'border-crimson-600 ring-2 ring-crimson-600/40'
                    : 'border-charcoal-900/10 dark:border-white/10'
                }`}
              >
                <div className="faculty-portrait-stage relative aspect-[4/5] overflow-hidden">
                  {member.image ? (
                    <img src={member.image} alt={member.name} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover object-top" />
                  ) : (
                    <PortraitPlaceholder name={member.name} />
                  )}
                  {selected && (
                    <span className="absolute left-2 top-2 rounded-full bg-crimson-600 px-2.5 py-1 text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-white">
                      Selected
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <h3 className="font-display text-[1.05rem] font-semibold text-charcoal-900 dark:text-white">{member.name}</h3>
                  <div className="mt-auto flex flex-col gap-2">
                    <Link
                      to={applyHref({ level: course.level, subject: course.subject, teacher: member.slug })}
                      className="inline-flex min-h-10 items-center justify-center rounded-full bg-crimson-600 px-3 text-[0.8125rem] font-semibold text-white transition hover:bg-[linear-gradient(135deg,#ed2947,#b41430_60%,#93152e)]"
                    >
                      Apply with {firstName(member.name)}
                    </Link>
                    <Link
                      to={teacherPath(member)}
                      state={{ from: '/faculty' }}
                      className="hover-red inline-flex min-h-10 items-center justify-center rounded-full border border-charcoal-900/15 bg-white px-3 text-[0.8125rem] font-semibold text-charcoal-800 dark:border-white/15 dark:bg-charcoal-900 dark:text-charcoal-100"
                    >
                      View profile
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <ApplyBand
        className="mt-16 sm:mt-24"
        title={`Apply for ${course.levelLabel} ${course.subject}`}
        level={course.level}
        subject={course.subject}
        teacher={picked ?? undefined}
      />
    </div>
  );
}
