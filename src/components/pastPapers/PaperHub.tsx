import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Atom, BookOpen, BookOpenCheck, Calculator, Check, Cpu, Dna, FlaskConical, Landmark, Languages, MessageCircle, Search, Sparkles, TrendingUp } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { whatsappHref } from '@/data/contact';
import { PAPER_SUBJECTS, pastPapers, type PaperSession, type PaperSubjectTheme } from '@/data/pastPapers';
import {
  HUB_LEVELS,
  SESSION_LABEL,
  filtersFromParams,
  filtersToParams,
  groupByTopic,
  hubLevelOf,
  levelSummary,
  normalizePapers,
  searchPapers,
  sessionsIn,
  sortNewest,
  subjectIdOf,
  subjectsForLevel,
  yearsIn,
  type HubFilters,
  type HubLevelId,
  type Paper,
} from '@/lib/pastPapers';
import { progressActions, useProgress } from '@/lib/paperProgress';
import { FeaturedPaper, PaperRow } from './PaperCards';
import { focusRing } from './shared';
import { YearTimeline } from './YearTimeline';
import { PaperViewerProvider } from './PaperViewer';

const ALL_PAPERS = normalizePapers(pastPapers);
/** First subject that has any papers (Mathematics today). */
const DEFAULT_SUBJECT = PAPER_SUBJECTS.find((s) => ALL_PAPERS.some((p) => subjectIdOf(p) === s.id))?.id ?? PAPER_SUBJECTS[0].id;

const SUBJECT_ICONS: Record<PaperSubjectTheme, typeof Calculator> = {
  maths: Calculator,
  physics: Atom,
  chemistry: FlaskConical,
  biology: Dna,
  language: Languages,
  commerce: TrendingUp,
  computing: Cpu,
  islamiyat: BookOpen,
  history: Landmark,
};

/** SUBJECT chips — radio-group pattern; scrolls sideways on mobile, wraps in the desktop sidebar. Subjects without papers are muted. */
function SubjectChips({ level, value, onChange }: { level: HubLevelId; value: string; onChange: (id: string) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const subjects = subjectsForLevel(ALL_PAPERS, level);
  const index = Math.max(0, subjects.findIndex((s) => s.id === value));

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const last = subjects.length - 1;
    const next =
      e.key === 'ArrowDown' || e.key === 'ArrowRight' ? (index === last ? 0 : index + 1)
      : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? (index === 0 ? last : index - 1)
      : e.key === 'Home' ? 0
      : e.key === 'End' ? last
      : -1;
    if (next === -1) return;
    e.preventDefault();
    onChange(subjects[next].id);
    refs.current[next]?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-labelledby="hub-subject-label"
      onKeyDown={onKey}
      className="syl-chips -mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-2 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 lg:pb-0"
    >
      {subjects.map((s, i) => {
        const Icon = SUBJECT_ICONS[s.theme];
        const on = s.id === value;
        return (
          <button
            key={s.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={i === index ? 0 : -1}
            onClick={() => onChange(s.id)}
            className={`inline-flex min-h-11 shrink-0 snap-start items-center gap-2 whitespace-nowrap rounded-full border px-3.5 text-[0.8125rem] font-semibold transition-colors ${focusRing} ${
              on
                ? 'border-crimson/60 bg-crimson/[0.08] text-charcoal-900 dark:bg-crimson/[0.12] dark:text-white'
                : s.status === 'todo'
                  ? 'border-charcoal-900/10 text-charcoal-600 hover:border-charcoal-900/25 dark:border-white/10 dark:text-charcoal-300 dark:hover:border-white/25'
                  : 'border-charcoal-900/15 text-charcoal-800 hover:border-charcoal-900/30 dark:border-white/15 dark:text-charcoal-100'
            }`}
          >
            <Icon className={`h-4 w-4 ${on ? 'text-crimson-600 dark:text-crimson-300' : ''}`} aria-hidden />
            {s.name}
            {s.status === 'todo' && <span className="sr-only"> (papers coming soon)</span>}
          </button>
        );
      })}
    </div>
  );
}

/** LEVEL list — radio-group pattern (arrow keys move and select). Horizontal scroller on mobile. */
function LevelList({ papers, value, onChange }: { papers: Paper[]; value: HubLevelId; onChange: (id: HubLevelId) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const index = HUB_LEVELS.findIndex((l) => l.id === value);

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const last = HUB_LEVELS.length - 1;
    const next =
      e.key === 'ArrowDown' || e.key === 'ArrowRight' ? (index === last ? 0 : index + 1)
      : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? (index === 0 ? last : index - 1)
      : e.key === 'Home' ? 0
      : e.key === 'End' ? last
      : -1;
    if (next === -1) return;
    e.preventDefault();
    onChange(HUB_LEVELS[next].id);
    refs.current[next]?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-labelledby="hub-level-label"
      onKeyDown={onKey}
      className="relative -mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden"
    >
      {HUB_LEVELS.map((l, i) => {
        const { count, subtitle } = levelSummary(papers, l.id);
        const active = l.id === value;
        return (
          <button
            key={l.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(l.id)}
            className={`flex min-h-14 min-w-[11.5rem] shrink-0 snap-start items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-[border-color,background-color] duration-300 lg:min-w-0 ${focusRing} ${
              active
                ? 'border-crimson/60 bg-crimson/[0.08] shadow-[inset_3px_0_0_0_theme(colors.crimson.600)] dark:bg-crimson/[0.12]'
                : 'border-charcoal-900/10 hover:border-charcoal-900/25 dark:border-white/10 dark:hover:border-white/25'
            }`}
          >
            <span className="min-w-0 flex-1">
              <span className={`block text-[0.9375rem] font-semibold ${active ? 'text-charcoal-900 dark:text-white' : 'text-charcoal-800 dark:text-charcoal-100'}`}>
                {l.label}
              </span>
              <span className="mt-0.5 block truncate text-[0.8125rem] text-charcoal-600 dark:text-charcoal-300">{subtitle}</span>
            </span>
            <span
              className={`grid h-7 min-w-7 place-items-center rounded-full px-2 text-[0.8125rem] font-semibold tabular-nums ${
                active ? 'bg-crimson-600 text-white' : 'bg-charcoal-900/[0.06] text-charcoal-700 dark:bg-white/10 dark:text-charcoal-200'
              }`}
            >
              <span className="sr-only">, </span>
              {count}
              <span className="sr-only"> papers</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** SESSION checkboxes styled as chips (only sessions present in the data). */
function SessionChips({ options, value, onToggle }: { options: PaperSession[]; value: PaperSession[]; onToggle: (s: PaperSession) => void }) {
  return (
    <fieldset>
      <legend className="label-caps text-charcoal-600 dark:text-charcoal-300">Session</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((s) => {
          const on = value.includes(s);
          return (
            <label
              key={s}
              className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-[0.875rem] font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-crimson has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-offwhite dark:has-[:focus-visible]:ring-offset-charcoal-900 ${
                on
                  ? 'border-crimson/60 bg-crimson/[0.08] text-charcoal-900 dark:bg-crimson/[0.12] dark:text-white'
                  : 'border-charcoal-900/15 text-charcoal-700 hover:border-charcoal-900/30 dark:border-white/15 dark:text-charcoal-200'
              }`}
            >
              <input type="checkbox" checked={on} onChange={() => onToggle(s)} className="sr-only" />
              <span aria-hidden className={`grid h-4 w-4 place-items-center rounded border ${on ? 'border-crimson-600 bg-crimson-600 text-white' : 'border-charcoal-900/30 dark:border-white/30'}`}>
                {on && <Check className="h-3 w-3" strokeWidth={3} />}
              </span>
              {SESSION_LABEL[s]}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function PaperHub() {
  const sessionOptions = useMemo(() => sessionsIn(ALL_PAPERS), []);
  const defaults = useMemo(
    () => ({ level: HUB_LEVELS.find((l) => levelSummary(ALL_PAPERS, l.id).count > 0)?.id ?? ('o-level' as HubLevelId), sessions: sessionOptions }),
    [sessionOptions],
  );
  const [params, setParams] = useSearchParams();
  // URL is the single source of truth for level, session, year and q (shareable links).
  const filters = filtersFromParams(params, defaults);
  const { level, sessions, year } = filters;
  // Search box keeps its own state (instant filtering); the URL catches up after a short pause.
  const [q, setQ] = useState(filters.q);
  const urlQ = filters.q;
  useEffect(() => {
    setQ((cur) => (cur.trim() === urlQ.trim() ? cur : urlQ));
  }, [urlQ]);
  const [view, setView] = useState<'year' | 'topic'>('year');
  // Subject + "search all subjects" live in their own params (HubFilters stays level/session/year/q).
  const subjectParam = params.get('subject');
  const subject = PAPER_SUBJECTS.some((s) => s.id === subjectParam) ? (subjectParam as string) : DEFAULT_SUBJECT;
  const subjectName = PAPER_SUBJECTS.find((s) => s.id === subject)?.name ?? '';
  const allSubjects = params.get('all') === '1';
  const searchRef = useRef<HTMLInputElement>(null);
  const progress = useProgress();

  const withSubject = (out: URLSearchParams, sub = subject, all = allSubjects) => {
    if (sub !== DEFAULT_SUBJECT) out.set('subject', sub);
    if (all) out.set('all', '1');
    return out;
  };
  const update = (patch: Partial<HubFilters>, extra: { subject?: string; all?: boolean } = {}) =>
    setParams(withSubject(filtersToParams({ ...filters, q, ...patch }, defaults), extra.subject ?? subject, extra.all ?? allSubjects), { replace: true });

  useEffect(() => {
    if (q.trim() === urlQ.trim()) return;
    const t = window.setTimeout(() => setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (q.trim()) next.set('q', q.trim());
      else next.delete('q');
      return next;
    }, { replace: true }), 250);
    return () => window.clearTimeout(t);
  }, [q, urlQ, setParams]);

  // "/" focuses search (unless the user is already typing somewhere).
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName))) return;
      e.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const levelLabel = HUB_LEVELS.find((l) => l.id === level)?.label ?? '';
  const subjectPapers = useMemo(() => ALL_PAPERS.filter((p) => subjectIdOf(p) === subject), [subject]);
  const levelPapers = useMemo(
    () => ALL_PAPERS.filter((p) => hubLevelOf(p) === level && (allSubjects || subjectIdOf(p) === subject)),
    [level, subject, allSubjects],
  );
  const comingSoon = !allSubjects && levelPapers.length === 0;
  const years = useMemo(() => yearsIn(levelPapers), [levelPapers]);
  const results = useMemo(
    () => sortNewest(searchPapers(levelPapers.filter((p) => sessions.includes(p.session) && (!year || p.year === year)), q)),
    [levelPapers, sessions, year, q],
  );
  const hasTopics = levelPapers.some((p) => p.topics?.length);
  const activeView = hasTopics ? view : 'year';
  const [featured, ...rest] = results;

  const toggleSession = (s: PaperSession) => update({ sessions: sessions.includes(s) ? sessions.filter((x) => x !== s) : [...sessions, s] });
  const setLevel = (id: HubLevelId) => {
    const ys = yearsIn(ALL_PAPERS.filter((p) => hubLevelOf(p) === id && (allSubjects || subjectIdOf(p) === subject)));
    update({ level: id, year: year && ys.includes(year) ? year : null });
  };
  const clearAll = () => {
    setQ('');
    setParams(withSubject(filtersToParams({ ...defaults, level, year: null, q: '' }, defaults)), { replace: true });
  };
  const setSubject = (id: string) => {
    const ys = yearsIn(ALL_PAPERS.filter((p) => hubLevelOf(p) === level && subjectIdOf(p) === id));
    update({ year: year && ys.includes(year) ? year : null }, { subject: id, all: false });
  };
  // Progress is keyed by paper id (falls back to the older merge key so earlier ticks survive).
  const doneProps = (p: Paper) => ({
    done: Boolean(progress.done[p.id] ?? progress.done[p.key]),
    onToggleDone: (d: boolean) => {
      progressActions.setDone(p.id, d);
      if (!d && p.key !== p.id) progressActions.setDone(p.key, false);
    },
    showSubject: allSubjects,
  });

  const scopeLabel = allSubjects ? 'All subjects' : subjectName;
  const countText = `${results.length} ${results.length === 1 ? 'paper' : 'papers'} · ${levelLabel} · ${scopeLabel}${year ? ` · ${year}` : ''}`;
  const tabCls = (on: boolean) =>
    `min-h-11 rounded-full px-4 text-[0.875rem] font-semibold transition-colors ${focusRing} ${
      on ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900' : 'text-charcoal-700 hover:text-charcoal-900 dark:text-charcoal-200 dark:hover:text-white'
    }`;

  return (
    <PaperViewerProvider>
    <div className="rounded-[1.75rem] border border-charcoal-900/10 bg-white/60 p-3 shadow-[0_40px_100px_-60px_rgba(16,20,24,0.45)] backdrop-blur-xl dark:border-white/10 dark:bg-charcoal-800/40 dark:shadow-[0_40px_100px_-60px_rgba(0,0,0,0.9)] sm:p-4">
      <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-[18.5rem_minmax(0,1fr)]">
        {/* Sidebar */}
        <aside aria-label="Filters" className="min-w-0 rounded-[1.25rem] border border-charcoal-900/[0.06] bg-white/70 p-4 dark:border-white/[0.06] dark:bg-charcoal-900/55 sm:p-5">
          <p id="hub-level-label" className="label-caps text-charcoal-600 dark:text-charcoal-300">
            Level
          </p>
          <div className="mt-3">
            <LevelList papers={allSubjects ? ALL_PAPERS : subjectPapers} value={level} onChange={setLevel} />
          </div>
          <p id="hub-subject-label" className="label-caps mt-6 text-charcoal-600 dark:text-charcoal-300">
            Subject
          </p>
          <div className="mt-3">
            <SubjectChips level={level} value={subject} onChange={setSubject} />
          </div>
          <div className="mt-6">
            <SessionChips options={sessionOptions} value={sessions} onToggle={toggleSession} />
          </div>
          {/* "My progress" card arrives in phase 3. */}
        </aside>

        {/* Main panel */}
        <section aria-labelledby="hub-results-heading" className="relative min-w-0 rounded-[1.25rem] border border-charcoal-900/[0.06] bg-white/70 p-4 dark:border-white/[0.06] dark:bg-charcoal-900/55 sm:p-6">
          <h2 id="hub-results-heading" className="sr-only">
            {levelLabel} {scopeLabel} past papers
          </h2>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <label htmlFor="hub-search" className="sr-only">
                {allSubjects ? `Search all ${levelLabel} papers` : `Search ${levelLabel} ${subjectName} papers`} by title, topic or code
              </label>
              <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-500 dark:text-charcoal-300" />
              <input
                ref={searchRef}
                id="hub-search"
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={allSubjects ? 'Search every subject: title, topic or code' : `Search ${subjectName}: title, topic or code`}
                aria-describedby="hub-search-hint"
                className="h-12 w-full rounded-xl border border-charcoal-900/15 bg-white pl-11 pr-12 text-[0.9375rem] text-charcoal-900 outline-none placeholder:text-charcoal-500 focus-visible:border-crimson/60 focus-visible:ring-2 focus-visible:ring-crimson/25 dark:border-white/15 dark:bg-charcoal-900 dark:text-white dark:placeholder:text-charcoal-400"
              />
              <kbd
                id="hub-search-hint"
                aria-label="Press slash to focus search"
                className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-charcoal-900/15 px-2 py-0.5 text-[0.75rem] font-semibold text-charcoal-600 dark:border-white/15 dark:text-charcoal-300 sm:block"
              >
                /
              </kbd>
            </div>
            <p aria-live="polite" className="shrink-0 text-[0.875rem] font-medium text-charcoal-700 dark:text-charcoal-200 sm:text-right">
              {countText}
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={allSubjects}
            onClick={() => update({ year: null }, { all: !allSubjects })}
            className={`mt-3 inline-flex min-h-11 items-center gap-2.5 rounded-full text-[0.875rem] font-medium text-charcoal-700 dark:text-charcoal-200 ${focusRing}`}
          >
            <span aria-hidden className={`relative h-5 w-9 rounded-full transition-colors ${allSubjects ? 'bg-crimson-600' : 'bg-charcoal-900/20 dark:bg-white/20'}`}>
              <span className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${allSubjects ? 'translate-x-4' : ''}`} />
            </span>
            Search all subjects
          </button>

          {!comingSoon && years.length > 0 && (
            <div className="mt-3">
              <YearTimeline years={years} value={year} onChange={(y) => update({ year: y })} />
            </div>
          )}

          {comingSoon ? (
            <div className="tab-fade mt-6 rounded-2xl border border-dashed border-charcoal-900/15 px-6 py-10 text-center dark:border-white/15">
              <BookOpenCheck className="mx-auto h-8 w-8 text-crimson-600 dark:text-crimson-400" aria-hidden />
              <p className="mt-4 font-display text-xl font-semibold text-charcoal-900 dark:text-white">
                {levelLabel} {subjectName} papers coming soon
              </p>
              <p className="mx-auto mt-2 max-w-md text-[0.9375rem] text-charcoal-600 dark:text-charcoal-300">
                We’re adding {subjectName} papers here. Ask us for practice material in the meantime, or revise with the AI Tutor.
              </p>
              <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <a
                  href={whatsappHref(`Hi Aark, can you share ${levelLabel} ${subjectName} practice papers?`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex min-h-11 items-center gap-2 rounded-full bg-crimson-600 px-5 text-[0.875rem] font-semibold text-white transition-colors hover:bg-crimson-700 ${focusRing}`}
                >
                  <MessageCircle className="h-4 w-4" aria-hidden /> Ask on WhatsApp
                </a>
                <Link
                  to="/ai-tutor"
                  className={`inline-flex min-h-11 items-center gap-2 rounded-full border border-charcoal-900/15 px-5 text-[0.875rem] font-semibold text-charcoal-900 transition-colors hover:border-crimson/50 dark:border-white/15 dark:text-white ${focusRing}`}
                >
                  <Sparkles className="h-4 w-4" aria-hidden /> Open the AI Tutor
                </Link>
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-charcoal-900/15 px-6 py-10 text-center dark:border-white/15">
              <BookOpenCheck className="mx-auto h-8 w-8 text-crimson-600 dark:text-crimson-400" aria-hidden />
              <p className="mt-4 font-display text-xl font-semibold text-charcoal-900 dark:text-white">Nothing here yet — but you can still practise.</p>
              <p className="mx-auto mt-2 max-w-md text-[0.9375rem] text-charcoal-600 dark:text-charcoal-300">
                No papers match these filters. Try another year or session, or work through the topic with the AI Tutor.
              </p>
              <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button href="/ai-tutor">Ask the AI Tutor</Button>
                <button type="button" onClick={clearAll} className={`min-h-11 rounded-full px-5 text-[0.875rem] font-semibold text-charcoal-700 hover:underline dark:text-charcoal-200 ${focusRing}`}>
                  Clear filters
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="mt-5">
                <FeaturedPaper paper={featured} {...doneProps(featured)} />
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-3">
                <h3 className="font-display text-lg font-semibold text-charcoal-900 dark:text-white">All papers</h3>
                {hasTopics && (
                  <div role="tablist" aria-label="Group papers" className="inline-flex rounded-full border border-charcoal-900/10 p-1 dark:border-white/10">
                    {(['year', 'topic'] as const).map((v) => (
                      <button
                        key={v}
                        id={`hub-tab-${v}`}
                        role="tab"
                        type="button"
                        aria-selected={activeView === v}
                        aria-controls="hub-tabpanel"
                        tabIndex={activeView === v ? 0 : -1}
                        onClick={() => setView(v)}
                        onKeyDown={(e) => {
                          if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
                            e.preventDefault();
                            const next = v === 'year' ? 'topic' : 'year';
                            setView(next);
                            document.getElementById(`hub-tab-${next}`)?.focus();
                          }
                        }}
                        className={tabCls(activeView === v)}
                      >
                        By {v}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div id="hub-tabpanel" role="tabpanel" aria-labelledby={`hub-tab-${activeView}`} key={activeView} className="tab-fade mt-4 space-y-6">
                {activeView === 'year'
                  ? (rest.length === 0 ? (
                      <p className="text-[0.9375rem] text-charcoal-600 dark:text-charcoal-300">That’s the only paper for these filters.</p>
                    ) : (
                      yearsIn(rest).map((y) => (
                        <section key={y} aria-label={String(y)}>
                          <h4 className="label-caps text-charcoal-600 dark:text-charcoal-300">{y}</h4>
                          <ul className="mt-3 space-y-2.5">
                            {rest.filter((p) => p.year === y).map((p, i) => (
                              <PaperRow key={p.key} paper={p} index={i} {...doneProps(p)} />
                            ))}
                          </ul>
                        </section>
                      ))
                    ))
                  : groupByTopic(results).map(([topic, list]) => (
                      <section key={topic} aria-label={topic}>
                        <h4 className="label-caps text-charcoal-600 dark:text-charcoal-300">
                          {topic} <span className="font-normal normal-case tracking-normal">· {list.length}</span>
                        </h4>
                        <ul className="mt-3 space-y-2.5">
                          {list.map((p, i) => (
                            <PaperRow key={p.key} paper={p} index={i} {...doneProps(p)} />
                          ))}
                        </ul>
                      </section>
                    ))}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
    </PaperViewerProvider>
  );
}
