import { CtaBand } from '@/components/ui/CtaBand';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { FacultyCard } from '@/components/faculty/FacultyCard';
import { LazyFacultyOverlay } from '@/components/faculty/LazyFacultyOverlay';
import { FilterChipRow, filterChipBase } from '@/components/ui/FilterChipRow';
import {
  facultySubjects,
  filterFacultyGroups,
  OTHER_SUBJECTS_LABEL,
  type FacultyMember,
} from '@/data/faculty';
import { useHistoryOverlay } from '@/hooks/useHistoryOverlay';

export function FacultyPage() {
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState('');
  const [active, setActive] = useState<FacultyMember | null>(null);
  const subjects = useMemo(() => facultySubjects(), []);
  const closeProfile = useCallback(() => setActive(null), []);
  const requestClose = useHistoryOverlay(active?.id ?? null, closeProfile);

  useEffect(() => {
    document.title = 'Faculty — Aark Academy';
  }, []);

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

  const groups = useMemo(() => filterFacultyGroups(subject, query), [query, subject]);

  const chipInactive =
    'border border-charcoal-900/10 text-charcoal-600 [@media(hover:hover)]:hover:border-crimson/45 [@media(hover:hover)]:hover:bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(247,250,255,0.94))] [@media(hover:hover)]:hover:text-charcoal-900 dark:border-white/10 dark:text-charcoal-300 dark:[@media(hover:hover)]:hover:border-crimson/45 dark:[@media(hover:hover)]:hover:bg-[linear-gradient(180deg,rgba(25,31,42,0.96),rgba(17,24,39,0.96))] dark:[@media(hover:hover)]:hover:text-white [@media(hover:hover)]:motion-safe:hover:-translate-y-0.5 [@media(hover:hover)]:motion-safe:hover:shadow-[0_14px_30px_-20px_rgba(237,41,71,0.38)]';
  const chipActive = 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900';

  return (
    <div className="pb-[calc(6rem+env(safe-area-inset-bottom))] pt-32 sm:pb-28 sm:pt-40 lg:pt-44">
      <header className="container-x">
        <span className="eyebrow">OUR FACULTY</span>
        <h1 className="h-section mt-5 max-w-5xl sm:mt-6">
          Meet the Educators Who{' '}
          <span className="accent-serif text-crimson">Shape Your Journey.</span>
        </h1>
        <p className="mt-5 max-w-3xl text-lede text-charcoal-600 dark:text-charcoal-200 sm:mt-6">
          A dedicated team of educators supporting students across Cambridge O
          Level, IGCSE and A Level programmes.
        </p>
      </header>

      <section className="container-x mt-8 lg:mt-14">
        <div className="rounded-[1.15rem] border border-charcoal-900/10 bg-white/70 p-4 dark:border-white/10 dark:bg-charcoal-900/95 sm:rounded-[1.35rem] sm:p-6">
          <div className="space-y-3.5 sm:space-y-4">
            <div className="relative w-full max-w-lg">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 z-[1] h-4 w-4 -translate-y-1/2 text-charcoal-400 dark:text-charcoal-500" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search faculty by name or subject"
                className="h-11 w-full rounded-full border border-charcoal-900/10 bg-white pl-10 pr-4 text-[0.875rem] text-charcoal-900 outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-charcoal-400 focus-visible:border-crimson/35 focus-visible:ring-2 focus-visible:ring-crimson/12 dark:border-white/10 dark:bg-charcoal-950 dark:text-white dark:placeholder:text-charcoal-500 sm:h-10"
                aria-label="Search faculty"
              />
            </div>
            <FilterChipRow aria-label="Filter faculty by subject">
              <button
                type="button"
                onClick={() => setSubject('')}
                className={`${filterChipBase} ${!subject ? chipActive : chipInactive}`}
              >
                All Faculty
              </button>
              {[...subjects, OTHER_SUBJECTS_LABEL].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setSubject(item)}
                  className={`${filterChipBase} ${subject === item ? chipActive : chipInactive}`}
                >
                  {item}
                </button>
              ))}
            </FilterChipRow>
          </div>
        </div>

        {groups.length === 0 ? (
          <div className="mt-8 rounded-[1.25rem] border border-charcoal-900/10 px-6 py-10 dark:border-white/10">
            <h2 className="font-display text-2xl font-semibold text-charcoal-900 dark:text-white">No matching faculty</h2>
            <p className="mt-3 body-copy text-charcoal-600 dark:text-charcoal-400">
              Try another name or subject filter.
            </p>
          </div>
        ) : (
          <div
            className="transition-[opacity] duration-300"
            style={{
              opacity: active ? 0.28 : 1,
              pointerEvents: active ? 'none' : 'auto',
            }}
          >
            {groups.map((group, groupIndex) => (
              <section
                key={group.id}
                aria-labelledby={group.heading ? `faculty-${group.id}` : undefined}
                aria-label={group.heading ? undefined : 'More faculty'}
                className="mt-8 sm:mt-12"
              >
                {group.heading && (
                  <h2
                    id={`faculty-${group.id}`}
                    className="font-display text-2xl font-semibold tracking-[-0.03em] text-charcoal-900 dark:text-white sm:text-3xl"
                  >
                    {group.heading}
                  </h2>
                )}
                <div
                  className={`grid grid-cols-2 items-stretch gap-2.5 sm:gap-5 lg:grid-cols-4 lg:gap-6 [perspective:1200px] ${
                    group.heading ? 'mt-4 sm:mt-6' : ''
                  }`}
                >
                  {group.members.map((member, i) => (
                    <FacultyCard
                      key={member.id}
                      member={member}
                      headingLevel="h3"
                      priority={groupIndex === 0 && i < 4}
                      onOpen={() => setActive(member)}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </section>

      <CtaBand
        className="pb-24 pt-20 sm:pb-28 sm:pt-24"
        eyebrow="Aark faculty · O Level & A Level"
        headline="Learn from Karachi’s"
        accent="top teachers."
        body="Live online O Level and A Level classes, taught by the teachers on this page."
        secondary={{ label: 'Browse courses', href: '/courses' }}
      />

      <LazyFacultyOverlay member={active} onClose={requestClose} />
    </div>
  );
}
