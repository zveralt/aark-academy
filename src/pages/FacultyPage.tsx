import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { facultyMembers, facultySubjects, matchesFacultyQuery } from '@/data/faculty';

export function FacultyPage() {
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState('');
  const subjects = useMemo(() => facultySubjects(), []);

  useEffect(() => {
    document.title = 'Faculty — Aark Academy';
  }, []);

  const filtered = useMemo(() => {
    return facultyMembers.filter((member) => {
      if (subject && (member.subject || 'Other verified subjects') !== subject) return false;
      if (query && !matchesFacultyQuery(member, query)) return false;
      return true;
    });
  }, [query, subject]);

  return (
    <div className="pb-28 pt-36 sm:pt-40 lg:pt-44">
      <header className="container-x">
        <span className="eyebrow">OUR FACULTY</span>
        <h1 className="h-section mt-6 max-w-5xl">
          Meet the Educators Who{' '}
          <span className="accent-serif text-crimson">Shape Your Journey.</span>
        </h1>
        <p className="mt-6 max-w-3xl text-lede text-charcoal-600 dark:text-charcoal-200">
          A dedicated team of educators supporting students across Cambridge O
          Level, IGCSE and A Level programmes.
        </p>
      </header>

      <section className="container-x mt-10 lg:mt-14">
        <div className="rounded-[1.35rem] border border-charcoal-900/10 bg-white/70 p-5 dark:border-white/10 dark:bg-charcoal-900/95 sm:p-6">
          <div className="space-y-4">
            <div className="relative max-w-lg">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 z-[1] h-4 w-4 -translate-y-1/2 text-charcoal-400 dark:text-charcoal-500" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search faculty by name or subject"
                className="h-10 w-full rounded-full border border-charcoal-900/10 bg-white pl-10 pr-4 text-[0.875rem] text-charcoal-900 outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-charcoal-400 focus-visible:border-crimson/35 focus-visible:ring-2 focus-visible:ring-crimson/12 dark:border-white/10 dark:bg-charcoal-950 dark:text-white dark:placeholder:text-charcoal-500"
                aria-label="Search faculty"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSubject('')}
                className={`inline-flex h-10 items-center rounded-full px-3.5 text-[0.8125rem] font-medium transition-[transform,border-color,background-image,color,box-shadow] duration-300 ease-premium motion-safe:hover:-translate-y-0.5 motion-safe:hover:shadow-[0_14px_30px_-20px_rgba(237,41,71,0.38)] ${
                  !subject
                    ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
                    : 'border border-charcoal-900/10 text-charcoal-600 hover:border-crimson/45 hover:bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(247,250,255,0.94))] hover:text-charcoal-900 dark:border-white/10 dark:text-charcoal-300 dark:hover:border-crimson/45 dark:hover:bg-[linear-gradient(180deg,rgba(25,31,42,0.96),rgba(17,24,39,0.96))] dark:hover:text-white'
                }`}
              >
                All Faculty
              </button>
              {[...subjects, 'Other verified subjects'].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setSubject(item)}
                  className={`inline-flex h-10 items-center rounded-full px-3.5 text-[0.8125rem] font-medium transition-[transform,border-color,background-image,color,box-shadow] duration-300 ease-premium motion-safe:hover:-translate-y-0.5 motion-safe:hover:shadow-[0_14px_30px_-20px_rgba(237,41,71,0.38)] ${
                    subject === item
                      ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
                      : 'border border-charcoal-900/10 text-charcoal-600 hover:border-crimson/45 hover:bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(247,250,255,0.94))] hover:text-charcoal-900 dark:border-white/10 dark:text-charcoal-300 dark:hover:border-crimson/45 dark:hover:bg-[linear-gradient(180deg,rgba(25,31,42,0.96),rgba(17,24,39,0.96))] dark:hover:text-white'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-8 rounded-[1.25rem] border border-charcoal-900/10 px-6 py-10 dark:border-white/10">
            <h2 className="font-display text-2xl font-semibold text-charcoal-900 dark:text-white">No matching faculty</h2>
            <p className="mt-3 body-copy text-charcoal-500 dark:text-charcoal-400">
              Try another name or subject filter.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {filtered.map((member) => (
              <article
                key={member.id}
                className="group overflow-hidden rounded-[1.1rem] border border-charcoal-900/10 bg-white/80 p-3 text-left shadow-[0_20px_55px_-42px_rgba(16,20,24,0.45)] transition-[transform,border-color,box-shadow] duration-500 ease-premium motion-safe:hover:-translate-y-1.5 motion-safe:hover:border-crimson/35 motion-safe:hover:shadow-[0_24px_70px_-42px_rgba(237,41,71,0.28)] dark:border-white/10 dark:bg-charcoal-900/85"
              >
                <div className="relative overflow-hidden rounded-[0.8rem] bg-charcoal-900/5 dark:bg-charcoal-800">
                  <img
                    src={member.image}
                    alt={`Portrait of ${member.name}`}
                    className="aspect-[3/4] w-full object-cover transition-transform duration-700 ease-premium motion-safe:group-hover:scale-[1.035]"
                    style={member.objectPosition ? { objectPosition: member.objectPosition } : undefined}
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal-950/35 via-transparent to-transparent opacity-70" />
                  <span className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-crimson transition-transform duration-500 ease-premium group-hover:scale-x-100" />
                </div>
                <div className="px-1 pb-2 pt-4">
                  <h2 className="font-display text-[1.05rem] font-semibold tracking-[-0.02em] text-charcoal-900 dark:text-white sm:text-[1.2rem]">
                    {member.name}
                  </h2>
                  {member.subject ? (
                    <p className="mt-1 text-[0.82rem] text-charcoal-500 dark:text-charcoal-300">
                      {member.subject}
                    </p>
                  ) : (
                    <p className="mt-1 text-[0.82rem] text-charcoal-400 dark:text-charcoal-400">
                      Subject specialisation to be published
                    </p>
                  )}
                  {member.levels?.length ? (
                    <p className="mt-2 text-[0.75rem] font-medium uppercase tracking-[0.08em] text-charcoal-400 dark:text-charcoal-400">
                      {member.levels.join(' · ')}
                    </p>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
