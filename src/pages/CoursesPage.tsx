import { CtaBand } from '@/components/ui/CtaBand';
import { whatsappHref } from '@/data/contact';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { CourseCard } from '@/components/courses/CourseCard';
import { PageHero } from '@/components/pages/PageHero';
import { FilterChipRow, filterChipBase } from '@/components/ui/FilterChipRow';
import {
  fetchCatalogueBatches,
  groupCourses,
  isMayJune2027,
  listSubjects,
  normalizeLevelParam,
  qualificationLevels,
  type CatalogueCourse,
} from '@/lib/lmsCourses';

export function CoursesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [courses, setCourses] = useState<CatalogueCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const sessionFilter = searchParams.get('session') === 'mj2027';
  const levelFilter = normalizeLevelParam(searchParams.get('level') || searchParams.get('qualification'));
  const subjectFilter = searchParams.get('subject') || '';
  const query = searchParams.get('q') || '';

  useEffect(() => {
    document.title = 'Courses — Aark Academy';
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchCatalogueBatches()
      .then((batches) => {
        if (cancelled) return;
        setCourses(groupCourses(batches));
        setError('');
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setCourses([]);
        setError(err instanceof Error ? err.message : 'Learn360 did not return courses.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const subjects = useMemo(() => listSubjects(courses, levelFilter || undefined), [courses, levelFilter]);

  const filtered = useMemo(() => {
    return courses.filter((course) => {
      if (levelFilter && course.qualification !== levelFilter) return false;
      if (subjectFilter && course.subject.toLowerCase() !== subjectFilter.toLowerCase()) return false;
      if (sessionFilter && !course.batches.some(isMayJune2027)) return false;
      if (query) {
        const haystack = `${course.courseTitle} ${course.subject} ${course.syllabusCode ?? ''} ${course.batches.map((batch) => batch.title).join(' ')}`.toLowerCase();
        if (!haystack.includes(query.toLowerCase())) return false;
      }
      return true;
    });
  }, [courses, levelFilter, query, sessionFilter, subjectFilter]);

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    // Prefer the new `level` param; drop legacy `qualification` when updating level filters.
    if (key === 'level') next.delete('qualification');
    if (key === 'level' && !value) next.delete('subject');
    setSearchParams(next, { replace: true });
  }

  return (
    <>
      <PageHero
        eyebrow="Course catalogue"
        title={
          <>
            Cambridge programmes across{' '}
            <span className="accent-serif text-crimson">subjects.</span>
          </>
        }
        lede="Browse live Learn360 courses for O Level, IGCSE and AS & A Level. Subject filters update from published batches — the catalogue grows as Aark adds programmes."
      />

      <div className="container-x pb-[calc(6rem+env(safe-area-inset-bottom))] sm:pb-28">
        <div className="flex flex-col gap-4 border-y border-charcoal-900/10 py-5 dark:border-white/10 sm:gap-5 sm:py-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full max-w-md flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(event) => updateParam('q', event.target.value)}
              placeholder="Search courses and batches"
              className="h-11 w-full rounded-full border border-charcoal-900/10 bg-white pl-11 pr-4 text-[0.9375rem] text-charcoal-900 outline-none transition-[border-color,box-shadow] focus-visible:border-crimson/40 focus-visible:ring-2 focus-visible:ring-crimson/15 dark:border-white/10 dark:bg-charcoal-900 dark:text-white sm:h-12"
              aria-label="Search courses"
            />
          </div>
          <FilterChipRow aria-label="Filter by session and qualification" className="lg:max-w-none">
            <button
              type="button"
              onClick={() => updateParam('session', sessionFilter ? '' : 'mj2027')}
              className={`${filterChipBase} px-4 ${
                sessionFilter
                  ? 'bg-crimson text-white'
                  : 'border border-charcoal-900/10 text-charcoal-700 hover:border-crimson/40 dark:border-white/10 dark:text-charcoal-200'
              }`}
            >
              May/June 2027
            </button>
            <button
              type="button"
              onClick={() => updateParam('level', '')}
              className={`${filterChipBase} px-4 ${
                !levelFilter
                  ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
                  : 'border border-charcoal-900/10 text-charcoal-700 dark:border-white/10 dark:text-charcoal-200'
              }`}
            >
              All levels
            </button>
            {qualificationLevels.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => updateParam('level', item.id)}
                className={`${filterChipBase} px-4 ${
                  levelFilter === item.id
                    ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
                    : 'border border-charcoal-900/10 text-charcoal-700 dark:border-white/10 dark:text-charcoal-200'
                }`}
              >
                {item.shortLabel}
              </button>
            ))}
          </FilterChipRow>
        </div>

        {subjects.length > 0 && (
          <FilterChipRow aria-label="Filter by subject" className="mt-4 sm:mt-6">
            <button
              type="button"
              onClick={() => updateParam('subject', '')}
              className={`${filterChipBase} ${
                !subjectFilter
                  ? 'border border-crimson/30 bg-crimson/5 text-crimson-700 dark:text-crimson-400'
                  : 'border border-charcoal-900/10 text-charcoal-600 dark:border-white/10 dark:text-charcoal-300'
              }`}
            >
              All subjects
            </button>
            {subjects.map((subject) => (
              <button
                key={subject}
                type="button"
                onClick={() => updateParam('subject', subject)}
                className={`${filterChipBase} ${
                  subjectFilter.toLowerCase() === subject.toLowerCase()
                    ? 'border border-crimson/30 bg-crimson/5 text-crimson-700 dark:text-crimson-400'
                    : 'border border-charcoal-900/10 text-charcoal-600 dark:border-white/10 dark:text-charcoal-300'
                }`}
              >
                {subject}
              </button>
            ))}
          </FilterChipRow>
        )}

        {sessionFilter && (
          <div className="mt-8 rounded-[1.25rem] border border-azure-500/20 bg-azure-500/[0.06] px-5 py-4 text-[0.9375rem] text-charcoal-700 dark:text-charcoal-200">
            Showing courses with May/June 2027 session labels from Learn360. Clear the filter to browse the full catalogue.
          </div>
        )}

        {!loading && !error && courses.length > 0 && subjects.length <= 1 && subjects[0] && /math/i.test(subjects[0]) && (
          <div className="mt-8 rounded-[1.25rem] border border-charcoal-900/10 px-5 py-4 text-[0.9375rem] text-charcoal-600 dark:border-white/10 dark:text-charcoal-300">
            Live Learn360 batches currently include {subjects[0]}. Additional subjects appear here automatically as Aark publishes them.
          </div>
        )}

        {loading && (
          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7" aria-busy="true">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-[26rem] animate-pulse rounded-[1.35rem] border border-charcoal-900/10 bg-charcoal-900/5 dark:border-white/10 dark:bg-white/[0.04]"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="mt-16 rounded-[1.25rem] border border-crimson/20 bg-crimson/5 px-6 py-8" role="alert">
            <h2 className="font-display text-2xl font-semibold text-charcoal-900 dark:text-white">Catalogue unavailable</h2>
            <p className="mt-3 max-w-2xl body-copy text-charcoal-600 dark:text-charcoal-300">{error}</p>
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="mt-16 rounded-[1.25rem] border border-charcoal-900/10 px-6 py-10 dark:border-white/10">
            <h2 className="font-display text-2xl font-semibold text-charcoal-900 dark:text-white">No matching courses</h2>
            <p className="mt-3 max-w-2xl body-copy text-charcoal-600 dark:text-charcoal-400">
              Learn360 did not return courses for this filter. Try clearing session, level or subject filters, or check back when new batches are published.
            </p>
          </div>
        )}

        {!loading && !error && (
          <div className="mt-16 space-y-20">
            {qualificationLevels.map((level) => {
              const items = filtered.filter((course) => course.qualification === level.id);
              if (levelFilter && levelFilter !== level.id) return null;
              return (
                <section key={level.id} id={level.id}>
                  <div className="max-w-2xl">
                    <p className="label-caps text-crimson-600 dark:text-crimson-400">{level.shortLabel}</p>
                    <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-charcoal-900 dark:text-white sm:text-4xl">
                      {level.label}
                    </h2>
                    <p className="mt-3 body-copy text-charcoal-600 dark:text-charcoal-400">{level.summary}</p>
                  </div>
                  {items.length === 0 ? (
                    <p className="mt-8 rounded-2xl border border-dashed border-charcoal-900/15 px-5 py-6 text-[0.9375rem] text-charcoal-600 dark:border-white/15 dark:text-charcoal-400">
                      No live Learn360 batches are published for {level.label} yet.
                    </p>
                  ) : (
                    <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
                      {items.map((course) => (
                        <CourseCard
                          key={course.courseId}
                          course={course}
                          highlight={sessionFilter || course.batches.some(isMayJune2027)}
                        />
                      ))}
                    </div>
                  )}
                </section>
              );
            })}

            {filtered.some((course) => course.qualification === 'other') && !levelFilter && (
              <section>
                <div className="max-w-2xl">
                  <p className="label-caps text-crimson-600 dark:text-crimson-400">Learn360</p>
                  <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-charcoal-900 dark:text-white sm:text-4xl">
                    Other programmes
                  </h2>
                  <p className="mt-3 body-copy text-charcoal-600 dark:text-charcoal-400">
                    Courses published in Learn360 that are not yet mapped to a Cambridge O Level, IGCSE or AS & A Level label.
                  </p>
                </div>
                <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
                  {filtered
                    .filter((course) => course.qualification === 'other')
                    .map((course) => (
                      <CourseCard key={course.courseId} course={course} highlight={false} />
                    ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
      <CtaBand
        className="pb-24 sm:pb-28"
        eyebrow="Admissions · O Level & A Level"
        headline="Found the right subjects?"
        accent="Let’s get you started."
        body="Choose your level and subjects on the form. Admissions confirms your batch, timings and fees on WhatsApp."
        secondary={{ label: 'Ask us on WhatsApp', href: whatsappHref('Hi Aark, I need help choosing subjects.'), external: true }}
      />
    </>
  );
}
