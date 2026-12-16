import { useEffect, type ReactNode } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, CalendarDays, Check, Users, Wallet } from 'lucide-react';
import { CtaBand } from '@/components/ui/CtaBand';
import { TeacherAvatar } from '@/components/courses/CourseCard';
import { PortraitPlaceholder } from '@/components/faculty/PortraitPlaceholder';
import { Button } from '@/components/ui/Button';
import { applyHref, courseDetail, DAY_LABEL, findCourse, formatFee, formatTime, TBA } from '@/data/courses';
import { teacherPath } from '@/data/faculty';
import { facultyProfiles } from '@/data/facultyProfiles';
import { flyerFees } from '@/data/fees';
import { LMS_LOGIN } from '@/data/lms';

const firstName = (name: string) => name.replace(/^(Dr\.|M\.)\s+/, '').split(/\s+/)[0];

const card =
  'rounded-[1.5rem] border border-charcoal-900/[0.08] bg-white shadow-[0_24px_60px_-44px_rgba(17,24,39,0.45)] dark:border-white/[0.08] dark:bg-charcoal-900 dark:shadow-[0_24px_60px_-40px_rgba(0,0,0,0.8)]';
const label = 'text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-charcoal-500 dark:text-charcoal-400';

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
  const days = new Set(course.schedule.map((slot) => slot.day)).size;

  return (
    <div className="pb-[calc(6rem+env(safe-area-inset-bottom))] pt-28 sm:pb-28 sm:pt-36 lg:pt-40">
      {/* Hero */}
      <header className="container-x">
        <Link
          to={`/courses?level=${course.levelSlug}`}
          className="inline-flex min-h-11 items-center gap-2 text-[0.875rem] font-medium text-charcoal-600 transition-colors duration-300 hover:text-crimson-700 dark:text-charcoal-300 dark:hover:text-crimson-300"
        >
          <ArrowLeft aria-hidden className="h-4 w-4" /> All {course.levelLabel} courses
        </Link>

        <div className={`${card} relative mt-4 overflow-hidden px-6 py-9 sm:px-10 sm:py-12 lg:px-14 lg:py-14`}>
          <div aria-hidden className="pointer-events-none absolute -right-28 -top-32 h-80 w-80 rounded-full bg-crimson-500/15 blur-3xl dark:bg-crimson-500/20" />
          <div aria-hidden className="pointer-events-none absolute -bottom-36 left-1/3 h-72 w-72 rounded-full bg-crimson-300/10 blur-3xl dark:bg-crimson-700/15" />

          <div className="relative grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full bg-[linear-gradient(135deg,#ff5c63,#ED2947_55%,#b41430)] px-3.5 py-1.5 text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                  {course.levelTag}
                </span>
                {course.syllabusCode && (
                  <span className="rounded-full border border-charcoal-900/10 px-3 py-1 text-[0.8125rem] font-medium tabular-nums text-charcoal-600 dark:border-white/10 dark:text-charcoal-300">
                    Syllabus {course.syllabusCode}
                  </span>
                )}
              </p>
              <h1 className="mt-6 font-display text-[2.75rem] font-bold leading-[0.95] tracking-[-0.04em] text-charcoal-900 dark:text-white sm:text-6xl lg:text-7xl">
                {course.subject}
              </h1>
              <p className="mt-3 accent-serif text-[1.5rem] text-crimson-600 dark:text-crimson-300 sm:text-[1.75rem]">{course.levelLabel}, taught live.</p>
              <p className="mt-6 max-w-2xl text-[1.0625rem] leading-relaxed text-charcoal-600 dark:text-charcoal-300">
                {detail?.detailOverview ?? course.description}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Button href={applyHref({ level: course.level, subject: course.subject, teacher: picked ?? undefined })}>Apply now</Button>
                <a
                  href={LMS_LOGIN}
                  className="inline-flex min-h-11 items-center text-[0.9375rem] font-medium text-charcoal-700 underline-offset-4 transition-colors duration-300 hover:text-crimson-700 hover:underline dark:text-charcoal-200 dark:hover:text-crimson-300"
                >
                  Already a student? Log in to Aark Portal
                </a>
              </div>
            </div>

            <dl className="grid gap-3 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
              <Fact icon={Wallet} term="Fee per subject / month" value={formatFee(course.fee)} />
              <Fact
                icon={Users}
                term="Teachers"
                value={
                  <span className="flex items-center gap-3">
                    <span className="flex -space-x-2" aria-hidden>
                      {course.teachers.slice(0, 4).map((member) => (
                        <TeacherAvatar key={member.id} member={member} className="h-7 w-7" />
                      ))}
                    </span>
                    {course.teachers.length} to choose from
                  </span>
                }
              />
              <Fact icon={CalendarDays} term="Classes" value={days ? `${days} ${days === 1 ? 'day' : 'days'} a week` : TBA} />
            </dl>
          </div>
        </div>
      </header>

      {/* Teachers */}
      <section className="container-x mt-20 sm:mt-24" aria-labelledby="choose-teacher">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow">YOUR TEACHER</span>
            <h2 id="choose-teacher" className="h-section mt-4 !text-[2rem] sm:!text-[2.5rem]">
              Choose your <span className="accent-serif text-crimson">teacher.</span>
            </h2>
          </div>
          <p className="max-w-md text-[0.9375rem] text-charcoal-600 dark:text-charcoal-300">
            Every teacher follows the same Cambridge syllabus. Pick the one you’d like, or leave it to admissions.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {course.teachers.map((member) => {
            const selected = member.slug === picked;
            const years = facultyProfiles[member.id]?.years;
            return (
              <article
                key={member.id}
                id={`teacher-${member.slug}`}
                aria-current={selected ? 'true' : undefined}
                className={`${card} group flex flex-col overflow-hidden transition-[transform,box-shadow] duration-300 ease-premium motion-safe:hover:-translate-y-1 hover:shadow-[0_30px_70px_-40px_rgba(237,41,71,0.45)] ${
                  selected ? '!border-crimson-600 ring-2 ring-crimson-600/30' : ''
                }`}
              >
                <Link to={teacherPath(member)} state={{ from: '/faculty' }} className="faculty-portrait-stage relative block aspect-[4/5] overflow-hidden" tabIndex={-1} aria-hidden>
                  {member.image ? (
                    <img
                      src={member.image}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 ease-premium motion-safe:group-hover:scale-[1.03]"
                    />
                  ) : (
                    <PortraitPlaceholder name={member.name} />
                  )}
                  {selected && (
                    <span className="absolute left-3 top-3 rounded-full bg-crimson-600 px-2.5 py-1 text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-white">
                      Your pick
                    </span>
                  )}
                  {years ? (
                    <span className="absolute bottom-3 left-3 rounded-full bg-[linear-gradient(135deg,#ff5c63,#ED2947_55%,#b41430)] px-2.5 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                      {years} yrs
                    </span>
                  ) : null}
                </Link>
                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <h3 className="font-display text-[1rem] font-semibold tracking-[-0.02em] text-charcoal-900 dark:text-white sm:text-[1.15rem]">{member.name}</h3>
                  <p className="mt-1 text-[0.8125rem] text-charcoal-500 dark:text-charcoal-400">
                    {years ? `${years} years teaching Cambridge` : 'Aark Academy faculty'}
                  </p>
                  <div className="mt-auto flex flex-col gap-2 pt-4">
                    <Link
                      to={applyHref({ level: course.level, subject: course.subject, teacher: member.slug })}
                      className="btn-red inline-flex min-h-10 items-center justify-center whitespace-nowrap rounded-full px-2.5 text-[0.75rem] font-semibold sm:px-3 sm:text-[0.8125rem]"
                    >
                      Apply with {firstName(member.name)}
                    </Link>
                    <Link
                      to={teacherPath(member)}
                      state={{ from: '/faculty' }}
                      className="hover-red inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-charcoal-900/15 bg-white px-3 text-[0.8125rem] font-semibold text-charcoal-800 dark:border-white/15 dark:bg-charcoal-900 dark:text-charcoal-100"
                    >
                      View profile <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Fees and schedule */}
      <section className="container-x mt-20 grid gap-5 sm:mt-24 lg:grid-cols-2" aria-label="Fees and schedule">
        <div className={`${card} p-7 sm:p-9`}>
          <p className={label}>Fees</p>
          <p className="mt-3 flex flex-wrap items-baseline gap-x-2">
            <span className="font-display text-[2.5rem] font-extrabold tracking-[-0.03em] tabular-nums text-charcoal-900 dark:text-white sm:text-[3rem]">
              {formatFee(course.fee)}
            </span>
            <span className="text-[0.9375rem] text-charcoal-500 dark:text-charcoal-400">per subject / month</span>
          </p>
          <ul className="mt-6 space-y-3 text-[0.9375rem] text-charcoal-700 dark:text-charcoal-200">
            <li className="flex gap-3">
              <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-crimson-600 dark:text-crimson-300" />
              Registration {formatFee({ min: flyerFees.registration })}, one-time
            </li>
            <li className="flex gap-3">
              <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-crimson-600 dark:text-crimson-300" />
              {flyerFees.discountNote}
            </li>
          </ul>
        </div>

        <div className={`${card} p-7 sm:p-9`}>
          <p className={label}>Schedule · Pakistan time</p>
          {course.schedule.length ? (
            <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {course.schedule.map((slot) => (
                <li
                  key={`${slot.day}-${slot.start}`}
                  className="flex items-center gap-3 rounded-2xl border border-crimson-600/10 bg-crimson-50/60 px-4 py-3 dark:border-crimson-400/10 dark:bg-crimson-500/[0.08]"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white font-display text-[0.8125rem] font-bold text-crimson-700 shadow-sm dark:bg-charcoal-900 dark:text-crimson-200">
                    {DAY_LABEL[slot.day]}
                  </span>
                  <span className="text-[0.9375rem] font-medium tabular-nums text-charcoal-800 dark:text-charcoal-100">
                    {formatTime(slot.start)} – {formatTime(slot.end)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <>
              <p className="mt-3 font-display text-[2rem] font-bold tracking-[-0.02em] text-charcoal-900 dark:text-white">{TBA}</p>
              <p className="mt-3 text-[0.9375rem] text-charcoal-600 dark:text-charcoal-300">
                Class times will be shared when you apply, and appear in your Aark Portal once you join.
              </p>
            </>
          )}
        </div>
      </section>

      {detail && detail.detailBody.length > 0 && (
        <section className="container-x mt-20 sm:mt-24" aria-labelledby="about-course">
          <div className={`${card} p-7 sm:p-10`}>
            <p id="about-course" className={label}>
              About this course
            </p>
            <div className="mt-4 max-w-3xl space-y-4 text-[1rem] leading-relaxed text-charcoal-700 dark:text-charcoal-200">
              {detail.detailBody.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
          </div>
        </section>
      )}

      <CtaBand
        className="mt-20 sm:mt-24"
        eyebrow={`Admissions open · ${course.levelLabel}`}
        headline={`Start ${course.subject} with Aark.`}
        accent={course.subject}
        body="Live online classes with Aark’s subject specialists. Admissions confirms your batch and fees."
        primary={{ label: 'Apply now', href: applyHref({ level: course.level, subject: course.subject, teacher: picked ?? undefined }) }}
      />
    </div>
  );
}

function Fact({ icon: Icon, term, value }: { icon: typeof Wallet; term: string; value: ReactNode }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-charcoal-900/[0.07] bg-offwhite/80 px-4 py-3.5 dark:border-white/[0.07] dark:bg-white/[0.03]">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-crimson-50 text-crimson-700 dark:bg-crimson-500/15 dark:text-crimson-200">
        <Icon aria-hidden className="h-[1.125rem] w-[1.125rem]" />
      </span>
      <div className="min-w-0">
        <dt className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-charcoal-500 dark:text-charcoal-400">{term}</dt>
        <dd className="mt-0.5 text-[0.9375rem] font-semibold text-charcoal-900 dark:text-white">{value}</dd>
      </div>
    </div>
  );
}
