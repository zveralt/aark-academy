import { CtaBand } from '@/components/ui/CtaBand';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { CourseCard } from '@/components/courses/CourseCard';
import { PageHero } from '@/components/pages/PageHero';
import { FilterChipRow, filterChipBase } from '@/components/ui/FilterChipRow';
import { chipClass } from '@/components/ui/chips';
import { courses, courseSubjects, slugify } from '@/data/courses';
import { LEVEL_LABEL, levelFromSlug, LEVEL_SLUG, type FacultyLevel } from '@/data/faculty';

const LEVELS: FacultyLevel[] = ['O', 'A'];

export function CoursesPage() {
  const [params, setParams] = useSearchParams();
  const level = levelFromSlug(params.get('level'));
  const subjectParam = params.get('subject') ?? '';
  const subject = courseSubjects.find((s) => slugify(s) === subjectParam) ?? '';
  const query = params.get('q') ?? '';
  const [notice, setNotice] = useState('');

  useEffect(() => {
    document.title = 'Courses — Aark Academy';
  }, []);

  const offered = (s: string, l: FacultyLevel | null) => !l || courses.some((c) => c.level === l && c.subject === s);

  const update = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(patch)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace: true });
  };

  const pickLevel = (l: FacultyLevel) => {
    const nextLevel = level === l ? null : l;
    if (subject && !offered(subject, nextLevel)) {
      setNotice(`${subject} isn’t offered at ${LEVEL_LABEL[l]}, so the subject filter was cleared.`);
      update({ level: nextLevel ? LEVEL_SLUG[nextLevel] : '', subject: '' });
    } else {
      setNotice('');
      update({ level: nextLevel ? LEVEL_SLUG[nextLevel] : '' });
    }
  };

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((course) => {
      if (level && course.level !== level) return false;
      if (subject && course.subject !== subject) return false;
      if (q) {
        const hay = `${course.subject} ${course.levelTag} ${course.syllabusCode ?? ''} ${course.teachers.map((t) => t.name).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [level, subject, query]);

  return (
    <div className="pb-[calc(6rem+env(safe-area-inset-bottom))] sm:pb-28">
      <PageHero
        eyebrow="Course catalogue"
        title={
          <>
            Cambridge courses, <span className="accent-serif text-crimson">taught live.</span>
          </>
        }
        lede="Choose a subject at O Level (which also prepares you for IGCSE) or AS & A Level, pick your teacher and apply. Once you join, your classes and materials appear in your Aark Portal."
      />

      <section className="container-x mt-6 lg:mt-8">
        <div
          role="group"
          aria-label="Level"
          className="relative mx-auto grid w-full max-w-md grid-cols-2 rounded-full border border-charcoal-900/10 bg-white p-1.5 shadow-[0_18px_40px_-30px_rgba(17,24,39,0.45)] dark:border-white/10 dark:bg-charcoal-900 sm:mx-0"
        >
          <span
            aria-hidden
            className={`absolute bottom-1.5 left-1.5 top-1.5 w-[calc(50%-0.375rem)] rounded-full bg-[linear-gradient(135deg,#ff5c63,#ED2947_55%,#b41430)] shadow-[0_12px_26px_-12px_rgba(237,41,71,0.7)] transition-[transform,opacity] duration-[400ms] ease-premium motion-reduce:transition-none ${
              level ? 'opacity-100' : 'opacity-0'
            } ${level === 'A' ? 'translate-x-full' : 'translate-x-0'}`}
          />
          {LEVELS.map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={level === l}
              onClick={() => pickLevel(l)}
              className={`relative z-[1] h-12 rounded-full text-[1rem] font-semibold tracking-[-0.01em] transition-colors duration-300 ease-premium sm:h-14 sm:text-[1.0625rem] ${
                level === l ? 'text-white' : 'text-charcoal-700 hover:text-crimson-700 dark:text-charcoal-200 dark:hover:text-crimson-300'
              }`}
            >
              {LEVEL_LABEL[l]}
            </button>
          ))}
        </div>

        <div className="mt-5 rounded-[1.15rem] border border-charcoal-900/10 bg-white p-4 dark:border-white/10 dark:bg-charcoal-900 sm:rounded-[1.35rem] sm:p-6">
          <div className="relative w-full lg:max-w-md">
            <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
            <input
              type="search"
              value={query}
              onChange={(event) => update({ q: event.target.value })}
              placeholder="Search subjects or teachers"
              className="h-11 w-full rounded-full border border-charcoal-900/10 bg-white pl-11 pr-4 text-[0.9375rem] text-charcoal-900 outline-none focus-visible:border-crimson/40 focus-visible:ring-2 focus-visible:ring-crimson/15 dark:border-white/10 dark:bg-charcoal-950 dark:text-white"
              aria-label="Search courses"
            />
          </div>

          <FilterChipRow aria-label="Filter by subject" className="mt-4">
            {courseSubjects.map((s) => {
              const available = offered(s, level);
              return (
                <button
                  key={s}
                  type="button"
                  disabled={!available}
                  aria-pressed={subject === s}
                  title={available ? undefined : `Not offered at ${LEVEL_LABEL[level!]}`}
                  onClick={() => {
                    setNotice('');
                    update({ subject: subject === s ? '' : slugify(s) });
                  }}
                  className={`${filterChipBase} ${chipClass(subject === s)} disabled:cursor-not-allowed disabled:opacity-40`}
                >
                  {s}
                </button>
              );
            })}
          </FilterChipRow>
          {notice && (
            <p role="status" className="mt-3 text-[0.875rem] text-crimson-700 dark:text-crimson-300">
              {notice}
            </p>
          )}
        </div>

        {shown.length === 0 ? (
          <div className="mt-10 rounded-[1.25rem] border border-charcoal-900/10 bg-white px-6 py-10 dark:border-white/10 dark:bg-charcoal-900">
            <h2 className="font-display text-2xl font-semibold text-charcoal-900 dark:text-white">No matching courses</h2>
            <p className="mt-3 body-copy text-charcoal-600 dark:text-charcoal-300">Try another level, subject or search.</p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
            {shown.map((course) => (
              <CourseCard key={course.href} course={course} />
            ))}
          </div>
        )}
      </section>

      <CtaBand
        className="mt-16 sm:mt-24"
        eyebrow="Admissions open · May/June 2027"
        headline="Pick your subjects. Start with Aark."
        accent="Start"
        body="Choose your level and subjects on the form. Admissions confirms your batch and fees."
      />
    </div>
  );
}
