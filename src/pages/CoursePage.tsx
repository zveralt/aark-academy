import { CtaBand } from '@/components/ui/CtaBand';
import { useEffect, useState } from 'react';
import { ResponsiveImage } from '@/components/ui/ResponsiveImage';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { PRICE_TO_BE_LISTED, courseDetailCopy } from '@/data/courseDescriptions';
import { getProgram } from '@/data/content';
import { LMS_LOGIN } from '@/data/lms';
import {
  fetchCatalogueBatches,
  findCourseBySlug,
  groupCourses,
  isMayJune2027,
  qualificationLevels,
  signupHref,
  type CatalogueCourse,
} from '@/lib/lmsCourses';
import { NotFoundPage } from '@/pages/NotFoundPage';

/** Band copy names only O Level or A Level (O Level courses also prepare for IGCSE). */
function bandLevel(key: string) {
  return /^(gce|a-level|as)/.test(key) ? 'A Level' : 'O Level';
}

function StaticProgramPage({ slug }: { slug: string }) {
  const program = getProgram(slug);
  useEffect(() => {
    document.title = program ? `${program.title} — Aark Academy` : 'Programme — Aark Academy';
  }, [program]);

  if (!program) return null;

  return (
    <article className="container-x pb-28 pt-36 sm:pt-40 lg:pt-44">
      <Link to="/courses" className="label-caps text-charcoal-600 transition-colors hover:text-crimson-600 dark:text-charcoal-400 dark:hover:text-crimson-400">
        All courses
      </Link>
      <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <span className="eyebrow">{program.tag}</span>
          <h1 className="h-section mt-6">{program.title}</h1>
          <p className="mt-8 max-w-2xl font-display text-xl font-medium leading-[1.5] tracking-[-0.02em] text-charcoal-700 dark:text-charcoal-200">
            {program.description}
          </p>
          <dl className="mt-10 grid grid-cols-2 gap-8 border-y border-charcoal-900/10 py-6 dark:border-white/10">
            <div>
              <dt className="label-caps text-charcoal-600 dark:text-charcoal-400">Level</dt>
              <dd className="mt-2 font-display text-lg font-semibold text-charcoal-900 dark:text-white">
                {program.stageLabel}
              </dd>
            </div>
            <div>
              <dt className="label-caps text-charcoal-600 dark:text-charcoal-400">Subject</dt>
              <dd className="mt-2 font-display text-lg font-semibold text-charcoal-900 dark:text-white">
                {program.tag}
              </dd>
            </div>
          </dl>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button href="/courses">Browse live courses</Button>
            <Button href={`/contact?topic=programs&program=${program.slug}`} variant="outline">
              Ask about enrolment
            </Button>
          </div>
        </div>
        <div className="lg:col-span-5 lg:pt-16">
          <figure className="overflow-hidden rounded-[1.25rem] bg-charcoal-200 dark:bg-charcoal-800">
            {/^\/img\/(.+)-800\.jpg$/.test(program.image) ? (
              <ResponsiveImage
                name={program.image.replace(/^\/img\/(.+)-800\.jpg$/, '$1')}
                widths={[480, 800]}
                fallback={800}
                sizes="(min-width: 1024px) 40vw, calc(100vw - 2.5rem)"
                width={800}
                height={1000}
                priority
                className="aspect-[4/5] w-full object-cover"
              />
            ) : (
              <img src={program.image} alt="" width={800} height={1000} decoding="async" className="aspect-[4/5] w-full object-cover" />
            )}
          </figure>
        </div>
      </div>

      <div className="mt-20 grid grid-cols-1 gap-16 border-t border-charcoal-900/10 pt-16 dark:border-white/10 lg:grid-cols-2">
        <section>
          <h2 className="font-display text-2xl font-semibold tracking-[-0.03em] text-charcoal-900 dark:text-white">
            Learning objectives
          </h2>
          <p className="mt-4 body-copy text-charcoal-600 dark:text-charcoal-400">
            Objectives for {program.title} will be published with the approved syllabus.
            They are not listed here until Aark confirms them.
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl font-semibold tracking-[-0.03em] text-charcoal-900 dark:text-white">
            What this pathway emphasises
          </h2>
          <ul className="mt-6 border-t border-charcoal-900/10 dark:border-white/10">
            {program.focus.map((item) => (
              <li
                key={item}
                className="border-b border-charcoal-900/10 py-4 font-display text-lg font-medium text-charcoal-900 dark:border-white/10 dark:text-white"
              >
                {item}
              </li>
            ))}
          </ul>
        </section>
      </div>
      <CtaBand
        contained={false}
        className="mt-20"
        eyebrow={`Admissions · ${bandLevel(slug)}`}
        headline="Ready for"
        accent={`${bandLevel(slug)}?`}
        body="Join live online classes with Aark’s subject specialists. Admissions confirms your batch, timings and fees on WhatsApp."
        secondary={{ label: 'Meet the faculty', href: '/faculty' }}
      />
    </article>
  );
}

function LiveCoursePage({ course }: { course: CatalogueCourse }) {
  const qualification = qualificationLevels.find((item) => item.id === course.qualification);
  const batches = course.batches;
  const presentation = courseDetailCopy(course);
  const apiOverview = batches.map((batch) => batch.summary || batch.description).find(Boolean) || '';
  const overview = presentation?.detailOverview || apiOverview;

  useEffect(() => {
    document.title = `${course.courseTitle} — Aark Academy`;
  }, [course.courseTitle]);

  return (
    <article className="container-x pb-28 pt-36 sm:pt-40 lg:pt-44">
      <Link to="/courses" className="label-caps text-charcoal-600 transition-colors hover:text-crimson-600 dark:text-charcoal-400 dark:hover:text-crimson-400">
        All courses
      </Link>

      <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-3">
            <span className="eyebrow">
              {[qualification?.label, course.subject, course.syllabusCode].filter(Boolean).join(' · ') || 'Learn360 course'}
            </span>
            {batches.some(isMayJune2027) && (
              <span className="rounded-full border border-azure-500/30 bg-azure-500/10 px-3 py-1 text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-azure-700 dark:text-azure-200">
                May/June 2027
              </span>
            )}
          </div>
          <h1 className="h-section mt-6">{course.courseTitle}</h1>
          {overview ? (
            <p className="mt-8 max-w-2xl font-display text-xl font-medium leading-[1.5] tracking-[-0.02em] text-charcoal-700 dark:text-charcoal-200">
              {overview}
            </p>
          ) : (
            <p className="mt-8 max-w-2xl body-copy text-charcoal-600 dark:text-charcoal-400">
              Course overview text has not been published for this programme yet. Batch availability below reflects the live Learn360 catalogue.
            </p>
          )}

          {presentation?.detailBody?.length ? (
            <div className="mt-8 max-w-2xl space-y-4 body-copy text-charcoal-600 dark:text-charcoal-300">
              {presentation.detailBody.map((paragraph) => (
                <p key={paragraph.slice(0, 48)}>{paragraph}</p>
              ))}
            </div>
          ) : null}

          <dl className="mt-10 grid grid-cols-2 gap-8 border-y border-charcoal-900/10 py-6 dark:border-white/10">
            <div>
              <dt className="label-caps text-charcoal-600 dark:text-charcoal-400">Qualification</dt>
              <dd className="mt-2 font-display text-lg font-semibold text-charcoal-900 dark:text-white">
                {qualification?.label || 'Programme'}
              </dd>
            </div>
            <div>
              <dt className="label-caps text-charcoal-600 dark:text-charcoal-400">Subject</dt>
              <dd className="mt-2 font-display text-lg font-semibold text-charcoal-900 dark:text-white">
                {course.subject}
              </dd>
            </div>
            <div>
              <dt className="label-caps text-charcoal-600 dark:text-charcoal-400">Price</dt>
              <dd className="mt-2">
                <span className="inline-flex items-center rounded-full border border-charcoal-900/10 bg-charcoal-900/[0.03] px-3 py-1 text-[0.8125rem] font-semibold tracking-[0.04em] text-charcoal-800 dark:border-white/15 dark:bg-white/[0.04] dark:text-white">
                  {PRICE_TO_BE_LISTED}
                </span>
              </dd>
            </div>
            <div>
              <dt className="label-caps text-charcoal-600 dark:text-charcoal-400">Live batches</dt>
              <dd className="mt-2 font-display text-lg font-semibold text-charcoal-900 dark:text-white">
                {batches.length}
              </dd>
            </div>
          </dl>
        </div>

        <aside className="lg:col-span-5">
          <div className="rounded-[1.5rem] border border-charcoal-900/10 bg-charcoal-900 p-7 text-white dark:border-white/10 sm:p-8">
            <p className="label-caps text-crimson-600 dark:text-crimson-400">Enrolment</p>
            <h2 className="mt-3 font-display text-2xl font-semibold tracking-[-0.03em]">
              Create your account, then learn in Learn360
            </h2>
            <p className="mt-4 text-[0.9375rem] leading-relaxed text-white/75">
              Create your student account and tell us your batch. Admissions confirm fees and enrol you, then your classes appear in Learn360.
            </p>
            <div className="mt-7 flex flex-col gap-3">
              <Button
                href={signupHref({
                  qualification: course.qualification,
                  courseTitle: course.courseTitle,
                  batchTitle: batches.length === 1 ? batches[0]?.title : undefined,
                })}
              >
                Create account for this course
              </Button>
              <Button href={LMS_LOGIN} variant="inverse">
                I already have an account
              </Button>
            </div>
          </div>
        </aside>
      </div>

      <section className="mt-20 border-t border-charcoal-900/10 pt-16 dark:border-white/10">
        <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-charcoal-900 dark:text-white">
          Available batches
        </h2>
        <p className="mt-3 max-w-2xl body-copy text-charcoal-600 dark:text-charcoal-400">
          Schedules and availability come from Learn360. Pricing is shown as To Be Listed until Aark publishes fees.
        </p>
        <ul className="mt-10 divide-y divide-charcoal-900/10 border-y border-charcoal-900/10 dark:divide-white/10 dark:border-white/10">
          {batches.map((batch) => (
            <li key={batch.id} className="grid gap-6 py-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-6">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-xl font-semibold text-charcoal-900 dark:text-white">{batch.title}</h3>
                  {isMayJune2027(batch) && (
                    <span className="rounded-full border border-azure-500/30 bg-azure-500/10 px-2.5 py-0.5 text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-azure-700 dark:text-azure-200">
                      May/June 2027
                    </span>
                  )}
                </div>
                {batch.summary ? (
                  <p className="mt-3 body-copy text-charcoal-600 dark:text-charcoal-400">{batch.summary}</p>
                ) : null}
              </div>
              <dl className="grid grid-cols-2 gap-4 text-[0.875rem] lg:col-span-4">
                {batch.status ? (
                  <div>
                    <dt className="text-charcoal-400">Status</dt>
                    <dd className="mt-1 font-medium text-charcoal-900 dark:text-white">{batch.status}</dd>
                  </div>
                ) : null}
                <div>
                  <dt className="text-charcoal-400">Price</dt>
                  <dd className="mt-1">
                    <span className="inline-flex items-center rounded-full border border-charcoal-900/10 px-2.5 py-0.5 text-[0.75rem] font-semibold tracking-[0.04em] text-charcoal-800 dark:border-white/15 dark:text-white">
                      {PRICE_TO_BE_LISTED}
                    </span>
                  </dd>
                </div>
                {batch.starts || batch.ends ? (
                  <div className="col-span-2">
                    <dt className="text-charcoal-400">Schedule</dt>
                    <dd className="mt-1 font-medium text-charcoal-900 dark:text-white">
                      {[batch.starts, batch.ends].filter(Boolean).join(' → ')}
                    </dd>
                  </div>
                ) : null}
              </dl>
              <div className="lg:col-span-2 lg:justify-self-end">
                <Button
                  href={signupHref({
                    qualification: course.qualification,
                    courseTitle: course.courseTitle,
                    batchTitle: batch.title,
                  })}
                  className="w-full lg:w-auto"
                >
                  Register
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-16 grid gap-10 border-t border-charcoal-900/10 pt-16 dark:border-white/10 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-[-0.03em] text-charcoal-900 dark:text-white">
            After you register
          </h2>
          <ol className="mt-6 space-y-4 body-copy text-charcoal-600 dark:text-charcoal-300">
            <li>1. Create your Aark student account (your Learn360 login) and choose your batch.</li>
            <li>2. Our admissions team confirms fees with you on WhatsApp and enrols you.</li>
            <li>3. Log in to Learn360 to open your classes, materials and assessments.</li>
          </ol>
        </div>
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-[-0.03em] text-charcoal-900 dark:text-white">
            Syllabus support
          </h2>
          <p className="mt-4 body-copy text-charcoal-600 dark:text-charcoal-400">
            Detailed topic lists appear only when Learn360 publishes them for a batch. Students studying Cambridge mathematics can also use Aark’s separate AI Mathematics Tutor for syllabus-bound practice.
          </p>
          {/math/i.test(course.subject) && (
            <div className="mt-6">
              <Button href="/ai-tutor" variant="outline">
                Open AI Mathematics Tutor
              </Button>
            </div>
          )}
        </div>
      </section>
      <CtaBand
        contained={false}
        className="mt-20"
        eyebrow={`Admissions · ${bandLevel(course.qualification)}`}
        headline="Ready for"
        accent={`${[bandLevel(course.qualification), course.subject].filter(Boolean).join(' ')}?`}
        body="Join live online classes with Aark’s subject specialists. Admissions confirms your batch, timings and fees on WhatsApp."
        secondary={{ label: 'Meet the faculty', href: '/faculty' }}
      />
    </article>
  );
}

export function CoursePage() {
  const { slug } = useParams();
  const program = getProgram(slug);
  const [course, setCourse] = useState<CatalogueCourse | null>(null);
  const [loading, setLoading] = useState(!program);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (program || !slug) return;
    let cancelled = false;
    setLoading(true);
    fetchCatalogueBatches()
      .then((batches) => {
        if (cancelled) return;
        const match = findCourseBySlug(groupCourses(batches), slug);
        if (!match) {
          setNotFound(true);
          setCourse(null);
          return;
        }
        setCourse(match);
        setError('');
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Learn360 did not return this course.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [program, slug]);

  if (program && slug) return <StaticProgramPage slug={slug} />;

  if (loading) {
    return (
      <div className="container-x pb-28 pt-36 sm:pt-40 lg:pt-44" aria-busy="true">
        <div className="h-4 w-28 animate-pulse rounded bg-charcoal-900/10 dark:bg-white/10" />
        <div className="mt-8 h-14 w-3/4 max-w-xl animate-pulse rounded bg-charcoal-900/10 dark:bg-white/10" />
        <div className="mt-6 h-24 w-full max-w-2xl animate-pulse rounded bg-charcoal-900/10 dark:bg-white/10" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-x pb-28 pt-36 sm:pt-40 lg:pt-44">
        <Link to="/courses" className="label-caps text-charcoal-600 transition-colors hover:text-crimson-600 dark:text-charcoal-400 dark:hover:text-crimson-400">
          All courses
        </Link>
        <div className="mt-10 rounded-[1.25rem] border border-crimson/20 bg-crimson/5 px-6 py-8" role="alert">
          <h1 className="font-display text-3xl font-semibold text-charcoal-900 dark:text-white">Course unavailable</h1>
          <p className="mt-3 max-w-2xl body-copy text-charcoal-600 dark:text-charcoal-300">{error}</p>
        </div>
      </div>
    );
  }

  if (notFound || !course) return <NotFoundPage />;

  return <LiveCoursePage course={course} />;
}
