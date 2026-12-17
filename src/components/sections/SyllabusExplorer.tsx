import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Atom, Calculator, ChevronDown, Cpu, Dna, FileText, FlaskConical, Languages, Search, Sparkles, TrendingUp, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { CtaBand } from '@/components/ui/CtaBand';
import { applyHref } from '@/data/courses';
import { Reveal } from '@/components/ui/Reveal';
import { programs } from '@/data/content';
import { subjectSpecificSlug, syllabus, type LevelSyllabus, type SubjectTheme, type SyllabusSubject, type SyllabusTopic } from '@/data/syllabus';

const focusRing =
  'outline-none focus-visible:ring-2 focus-visible:ring-crimson focus-visible:ring-offset-2 focus-visible:ring-offset-offwhite dark:focus-visible:ring-offset-charcoal-900';

/** TODO: point at a topic-aware AI Tutor route if one is added. */
const AI_TUTOR_HREF = '/ai-tutor';

const chip =
  'inline-flex items-center rounded-full border border-charcoal-900/10 bg-charcoal-900/[0.04] px-2.5 py-0.5 text-[0.8125rem] font-medium text-charcoal-700 dark:border-white/10 dark:bg-white/[0.06] dark:text-charcoal-200';
const chipAccent =
  'inline-flex items-center rounded-full border border-crimson/30 bg-crimson/[0.08] px-2.5 py-0.5 text-[0.8125rem] font-semibold text-crimson-700 dark:bg-crimson/15 dark:text-crimson-300';
const footBtn =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-charcoal-900/15 bg-white/70 px-5 text-[0.875rem] font-semibold text-charcoal-900 transition-colors hover:border-charcoal-900/30 dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:hover:border-white/30';
const footBtnAccent =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-crimson/40 bg-crimson/[0.08] px-5 text-[0.875rem] font-semibold text-crimson-700 transition-colors hover:border-crimson hover:bg-crimson/[0.14] dark:bg-crimson/10 dark:text-crimson-200';

function highlight(text: string, q: string): ReactNode {
  if (!q) return text;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i === -1) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-sm bg-crimson/15 px-0.5 text-inherit dark:bg-crimson/25">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Counts 0 → value once the number scrolls into view. Screen readers get the final value only. */
function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(() => (reducedMotion() || typeof IntersectionObserver === 'undefined' ? value : 0));

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || typeof IntersectionObserver === 'undefined') {
      setN(value);
      return;
    }
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (t: number) => {
          const p = Math.min(1, (t - t0) / 900);
          setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value]);

  return (
    <>
      <span ref={ref} aria-hidden>
        {n}
      </span>
      <span className="sr-only">{value}</span>
    </>
  );
}

const serif = "'Instrument Serif', Georgia, serif";

/** Per-theme motif drawn in the accent colour (currentColor) over a shared grid + glow. */
const ART: Record<SubjectTheme | 'fallback', ReactNode> = {
  maths: (
    <>
      <path d="M40 160H370M80 200V25" stroke="white" strokeOpacity="0.25" strokeWidth="1.25" />
      <path d="M40 170C90 168 110 60 160 62S220 150 260 140 320 40 370 34" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M40 170C90 168 110 60 160 62S220 150 260 140 320 40 370 34V160H40Z" fill="currentColor" fillOpacity="0.08" />
      <circle cx="160" cy="62" r="4.5" fill="currentColor" stroke="white" strokeOpacity="0.8" strokeWidth="1.5" />
      <circle cx="260" cy="140" r="4.5" fill="currentColor" stroke="white" strokeOpacity="0.8" strokeWidth="1.5" />
      <g fill="currentColor" fontFamily={serif} fontStyle="italic">
        <text x="300" y="80" fontSize="44" fillOpacity="0.35">∑</text>
        <text x="110" y="52" fontSize="30" fillOpacity="0.3">π</text>
        <text x="205" y="200" fontSize="40" fillOpacity="0.25">∫</text>
        <text x="335" y="190" fontSize="30" fillOpacity="0.3">√</text>
      </g>
    </>
  ),
  physics: (
    <>
      <g fill="none" stroke="currentColor" strokeWidth="1.6">
        <ellipse cx="270" cy="95" rx="90" ry="28" strokeOpacity="0.85" />
        <ellipse cx="270" cy="95" rx="90" ry="28" strokeOpacity="0.5" transform="rotate(60 270 95)" />
        <ellipse cx="270" cy="95" rx="90" ry="28" strokeOpacity="0.5" transform="rotate(-60 270 95)" />
      </g>
      <circle cx="270" cy="95" r="9" fill="currentColor" />
      <circle cx="360" cy="95" r="4" fill="white" fillOpacity="0.8" />
      <path d="M20 185q20-32 40 0t40 0 40 0 40 0 40 0" fill="none" stroke="currentColor" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
      <g fill="currentColor" fontFamily={serif} fontStyle="italic">
        <text x="60" y="75" fontSize="38" fillOpacity="0.35">λ</text>
        <text x="150" y="50" fontSize="28" fillOpacity="0.25">Ω</text>
      </g>
    </>
  ),
  chemistry: (
    <>
      <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
        <path d="M130 66 159 83V117L130 134 101 117V83Z" strokeOpacity="0.85" />
        <path d="M159 83 188 66 217 83V117L188 134 159 117" strokeOpacity="0.6" />
        <path d="M217 83 246 66M101 117 72 134" strokeOpacity="0.5" />
        <path d="M300 40H330M308 40V85L280 150A8 8 0 0 0 287 162H343A8 8 0 0 0 350 150L322 85V40" strokeOpacity="0.75" />
      </g>
      <path d="M290 130H340L350 150A8 8 0 0 1 343 162H287A8 8 0 0 1 280 150Z" fill="currentColor" fillOpacity="0.3" />
      <circle cx="246" cy="66" r="5" fill="currentColor" />
      <circle cx="72" cy="134" r="5" fill="currentColor" />
      <circle cx="312" cy="112" r="3" fill="white" fillOpacity="0.6" />
      <circle cx="322" cy="100" r="2" fill="white" fillOpacity="0.5" />
    </>
  ),
  biology: (
    <>
      <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <path d="M40 112C60 62 100 62 120 112S180 162 200 112 260 62 280 112 340 162 360 112" strokeOpacity="0.85" />
        <path d="M40 112C60 162 100 162 120 112S180 62 200 112 260 162 280 112 340 62 360 112" strokeOpacity="0.5" />
      </g>
      <path d="M80 75V149M160 75V149M240 75V149M320 75V149" stroke="white" strokeOpacity="0.25" strokeWidth="1.5" />
      <circle cx="330" cy="45" r="22" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeOpacity="0.5" />
      <circle cx="336" cy="42" r="7" fill="currentColor" fillOpacity="0.6" />
    </>
  ),
  language: (
    <>
      <g fill="currentColor" fontFamily={serif}>
        <text x="40" y="140" fontSize="140" fillOpacity="0.4">“</text>
        <text x="190" y="120" fontSize="84" fontStyle="italic" fillOpacity="0.35">Aa</text>
        <text x="300" y="70" fontSize="36" fillOpacity="0.3" direction="rtl">اردو</text>
      </g>
      <path d="M60 165H240M60 180H210M60 195H180" stroke="white" strokeOpacity="0.18" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  commerce: (
    <>
      <path d="M40 190H370" stroke="white" strokeOpacity="0.25" strokeWidth="1.25" />
      <g fill="currentColor">
        <rect x="70" y="140" width="26" height="50" rx="3" fillOpacity="0.35" />
        <rect x="110" y="115" width="26" height="75" rx="3" fillOpacity="0.45" />
        <rect x="150" y="125" width="26" height="65" rx="3" fillOpacity="0.4" />
        <rect x="190" y="85" width="26" height="105" rx="3" fillOpacity="0.55" />
      </g>
      <path d="M60 120 120 95 160 105 220 60 260 70" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeOpacity="0.7">
        <ellipse cx="320" cy="150" rx="28" ry="9" />
        <ellipse cx="320" cy="136" rx="28" ry="9" />
        <ellipse cx="320" cy="122" rx="28" ry="9" />
      </g>
    </>
  ),
  computing: (
    <>
      <text x="50" y="125" fontSize="62" fontFamily="ui-monospace, monospace" fill="currentColor" fillOpacity="0.45">
        &lt;/&gt;
      </text>
      <path d="M250 60 320 100 260 150 340 170M320 100 340 170" fill="none" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.8" />
      {[
        [250, 60],
        [320, 100],
        [260, 150],
        [340, 170],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="6" fill="currentColor" stroke="white" strokeOpacity="0.7" strokeWidth="1.5" />
      ))}
      <path d="M60 165H200M60 180H160" stroke="white" strokeOpacity="0.18" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  fallback: (
    <>
      <g fill="currentColor" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M200 80C175 65 140 65 120 72V160C140 153 175 153 200 168Z" fillOpacity="0.15" strokeOpacity="0.8" />
        <path d="M200 80C225 65 260 65 280 72V160C260 153 225 153 200 168Z" fillOpacity="0.1" strokeOpacity="0.6" />
      </g>
      <path d="M305 30 310 47 327 52 310 57 305 74 300 57 283 52 300 47Z" fill="currentColor" fillOpacity="0.7" />
      <path d="M95 40 98 49 107 52 98 55 95 64 92 55 83 52 92 49Z" fill="currentColor" fillOpacity="0.45" />
    </>
  ),
};

/** Decorative subject illustration: faint grid + red glow + a motif for the subject's theme (book + sparkle fallback). */
function PathwayArt({ theme }: { theme?: SubjectTheme }) {
  const gid = useId().replace(/:/g, '');
  return (
    <svg aria-hidden viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full bg-charcoal-950 text-crimson">
      <defs>
        <radialGradient id={`${gid}-glow`} cx="62%" cy="40%" r="60%">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.45" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
        <pattern id={`${gid}-grid`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="white" strokeOpacity="0.07" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="400" height="225" fill={`url(#${gid}-grid)`} />
      <rect width="400" height="225" fill={`url(#${gid}-glow)`} />
      <g key={theme ?? 'fallback'} className="syl-art">
        {ART[theme ?? 'fallback']}
      </g>
    </svg>
  );
}

const SUBJECT_ICONS: Record<SubjectTheme, typeof Calculator> = {
  maths: Calculator,
  physics: Atom,
  chemistry: FlaskConical,
  biology: Dna,
  language: Languages,
  commerce: TrendingUp,
  computing: Cpu,
};

const subjectLabel = (s: SyllabusSubject) => (s.code ? `${s.name} ${s.code}` : s.name);
const describe = (l: LevelSyllabus, s: SyllabusSubject) =>
  s.description ?? `${l.label} ${s.name}, taught topic by topic with past-paper practice and regular progress checks.`;
const joinHref = (l: LevelSyllabus, s: SyllabusSubject) => `/?level=${l.registerLevel}&subjects=${encodeURIComponent(s.name)}#register`;

/** Explorer state lives in its own params so browsing never pre-fills the #register form (?level / ?subjects). */
const URL_LEVEL = 'syl-level';
const URL_SUBJECT = 'syl-subject';
function readUrl() {
  const p = new URLSearchParams(typeof window === 'undefined' ? '' : window.location.search);
  const level = Math.max(0, syllabus.findIndex((l) => l.id === p.get(URL_LEVEL)));
  const sid = p.get(URL_SUBJECT);
  const subjects: Record<string, string> = {};
  if (sid && syllabus[level].subjects.some((s) => s.id === sid)) subjects[syllabus[level].id] = sid;
  return { level, subjects };
}

/** True from the `sm` breakpoint up (two topic columns). */
function useWide() {
  const query = '(min-width: 640px)';
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const onChange = () => setWide(m.matches);
    m.addEventListener('change', onChange);
    return () => m.removeEventListener('change', onChange);
  }, []);
  return wide;
}

/** Subject chooser: radio-group chip row (arrow keys); a filterable list on phones when there are many subjects. */
function SubjectPicker({ subjects, value, onChange }: { subjects: SyllabusSubject[]; value: string; onChange: (id: string) => void }) {
  const uid = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('');
  const current = subjects.find((s) => s.id === value) ?? subjects[0];
  const many = subjects.length > 8;
  const shown = subjects.filter((s) => s.name.toLowerCase().includes(filter.trim().toLowerCase()));

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const i = subjects.findIndex((s) => s.id === current.id);
    const last = subjects.length - 1;
    const next = { ArrowRight: i === last ? 0 : i + 1, ArrowDown: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, ArrowUp: i === 0 ? last : i - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    onChange(subjects[next].id);
    refs.current[next]?.focus();
    refs.current[next]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  const Icon = SUBJECT_ICONS[current.icon];
  return (
    <div className="mt-5">
      {many && (
        <div className="sm:hidden">
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls={`${uid}-list`}
            onClick={() => setOpen((o) => !o)}
            className={`flex min-h-12 w-full items-center gap-3 rounded-full border border-charcoal-900/15 bg-white/80 px-4 text-left text-[0.9375rem] font-semibold text-charcoal-900 dark:border-white/15 dark:bg-white/[0.04] dark:text-white ${focusRing}`}
          >
            <Icon className="h-4 w-4 text-crimson-600 dark:text-crimson-300" aria-hidden />
            <span className="flex-1">
              <span className="sr-only">Subject: </span>
              {current.name}
            </span>
            <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
          </button>
          {open && (
            <div
              id={`${uid}-list`}
              className="syl-in mt-2 rounded-2xl border border-charcoal-900/10 bg-white/90 p-2 shadow-lg backdrop-blur dark:border-white/10 dark:bg-charcoal-800/95"
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setOpen(false);
                  toggleRef.current?.focus();
                }
              }}
            >
              <input
                type="search"
                autoFocus
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                aria-label="Filter subjects"
                placeholder="Find a subject"
                className="syl-search h-11 w-full rounded-full border border-charcoal-900/15 bg-transparent px-4 text-base text-charcoal-900 outline-none focus-visible:border-crimson/60 focus-visible:ring-2 focus-visible:ring-crimson/30 dark:border-white/15 dark:text-white"
              />
              <div role="radiogroup" aria-label="Subject" className="syl-scroll mt-2 max-h-72 overflow-y-auto pr-1">
                {shown.map((s) => {
                  const I = SUBJECT_ICONS[s.icon];
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="radio"
                      aria-checked={s.id === current.id}
                      onClick={() => {
                        onChange(s.id);
                        setOpen(false);
                        setFilter('');
                        toggleRef.current?.focus();
                      }}
                      className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[0.9375rem] ${focusRing} ${
                        s.id === current.id ? 'bg-crimson/10 font-semibold text-crimson-700 dark:text-white' : 'text-charcoal-800 dark:text-charcoal-100'
                      }`}
                    >
                      <I className="h-4 w-4 shrink-0" aria-hidden /> {s.name}
                    </button>
                  );
                })}
                {shown.length === 0 && <p className="px-3 py-3 text-[0.875rem] text-charcoal-600 dark:text-charcoal-300">No subject matches “{filter}”.</p>}
              </div>
            </div>
          )}
        </div>
      )}
      <div
        role="radiogroup"
        aria-label="Subject"
        onKeyDown={onKey}
        className={`syl-chips -mx-1 snap-x gap-2 overflow-x-auto px-1 pb-2 pt-1 ${many ? 'hidden sm:flex' : 'flex'}`}
      >
        {subjects.map((s, i) => {
          const I = SUBJECT_ICONS[s.icon];
          const on = s.id === current.id;
          return (
            <button
              key={s.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              onClick={() => onChange(s.id)}
              className={`inline-flex min-h-11 shrink-0 snap-start items-center gap-2 whitespace-nowrap rounded-full border px-4 text-[0.875rem] font-semibold transition-colors ${focusRing} ${
                on
                  ? 'border-crimson/60 bg-crimson/10 text-crimson-700 shadow-[0_6px_20px_-10px_rgba(237,41,71,0.7)] dark:bg-crimson/15 dark:text-white'
                  : 'border-charcoal-900/10 bg-white/70 text-charcoal-700 hover:border-charcoal-900/25 hover:text-charcoal-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-charcoal-200 dark:hover:border-white/25 dark:hover:text-white'
              }`}
            >
              <I className={`h-4 w-4 ${on ? 'text-crimson-600 dark:text-crimson-300' : ''}`} aria-hidden />
              {s.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function SyllabusExplorer() {
  const uid = useId();
  const [initial] = useState(readUrl);
  const [levelIndex, setLevelIndex] = useState(initial.level);
  /** Selected subject id per level id, so switching level and back keeps the choice. */
  const [subjectByLevel, setSubjectByLevel] = useState<Record<string, string>>(initial.subjects);
  const touched = useRef(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const level = syllabus[levelIndex];
  const subject = level.subjects.find((s) => s.id === subjectByLevel[level.id]) ?? level.subjects[0];
  const label = subjectLabel(subject);
  const isTodo = subject.status === 'todo' || subject.topics.length === 0;
  const program = programs.find((p) => p.slug === level.programSlug);
  const subjectProgram = programs.find((p) => p.slug === subjectSpecificSlug);
  const q = query.trim();

  const searchRef = useRef<HTMLInputElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const wide = useWide();
  const [switched, setSwitched] = useState(false);
  const [allSubjects, setAllSubjects] = useState(false);

  const rows = useMemo(() => {
    const needle = q.toLowerCase();
    return subject.topics.map((t, index) => {
      const matches = needle ? t.subtopics.filter((s) => s.toLowerCase().includes(needle)).length : 0;
      return { topic: t, index, matches, isMatch: !needle || matches > 0 || t.title.toLowerCase().includes(needle) };
    });
  }, [subject, q]);
  const matchCount = rows.filter((r) => r.isMatch).length;
  // Subjects without a topic list can only be searched across subjects.
  const searchAll = allSubjects || isTodo;
  const allResults = useMemo(() => {
    const needle = q.toLowerCase();
    if (!searchAll || !needle) return [];
    return level.subjects
      .flatMap((s) =>
        s.topics.map((t) => ({ subject: s, topic: t, hits: t.subtopics.filter((x) => x.toLowerCase().includes(needle)) })),
      )
      .filter((r) => r.hits.length > 0 || r.topic.title.toLowerCase().includes(needle))
      .slice(0, 30);
  }, [searchAll, q, level]);
  const maxSub = Math.max(1, ...subject.topics.map((t) => t.subtopics.length));

  // Grid entry: cards rise once, the first time the grid scrolls into view.
  useEffect(() => {
    const el = gridRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return setInView(true);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // "/" focuses the topic search (ignored while typing elsewhere).
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      e.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  function onSearch(value: string) {
    setQuery(value);
    const needle = value.trim().toLowerCase();
    if (!needle || allSubjects || isTodo) return;
    // Auto-expand the best match: first topic with a matching sub-topic, else a title match.
    const hit =
      subject.topics.find((t) => t.subtopics.some((s) => s.toLowerCase().includes(needle))) ??
      subject.topics.find((t) => t.title.toLowerCase().includes(needle));
    setOpenId(hit ? hit.id : null);
  }

  // Sync level + subject to the URL (only after the visitor changes something).
  useEffect(() => {
    if (!touched.current) return;
    const url = new URL(window.location.href);
    url.searchParams.set(URL_LEVEL, level.id);
    url.searchParams.set(URL_SUBJECT, subject.id);
    window.history.replaceState(window.history.state, '', url);
  }, [level.id, subject.id]);

  function selectLevel(i: number, focus = false) {
    touched.current = true;
    setLevelIndex(i);
    setOpenId(null);
    setQuery('');
    setSwitched(true);
    if (focus) tabRefs.current[i]?.focus();
  }

  /** From an all-subjects result: switch subject, keep the query, open the topic. */
  function jumpTo(subjectId: string, topicId: string) {
    touched.current = true;
    setSubjectByLevel((m) => ({ ...m, [level.id]: subjectId }));
    setAllSubjects(false);
    setOpenId(topicId);
    setSwitched(true);
  }

  function selectSubject(id: string) {
    touched.current = true;
    setSubjectByLevel((m) => ({ ...m, [level.id]: id }));
    setOpenId(null);
    setQuery('');
    setSwitched(true);
  }

  function onTabKey(e: KeyboardEvent<HTMLDivElement>) {
    const last = syllabus.length - 1;
    const map: Record<string, number> = {
      ArrowRight: levelIndex === last ? 0 : levelIndex + 1,
      ArrowLeft: levelIndex === 0 ? last : levelIndex - 1,
      Home: 0,
      End: last,
    };
    if (e.key in map) {
      e.preventDefault();
      selectLevel(map[e.key], true);
    }
  }

  const tabId = (i: number) => `${uid}-tab-${i}`;
  const panelId = `${uid}-panel`;

  const subtopicCount = subject.topics.reduce((n, t) => n + t.subtopics.length, 0);
  const paperCount = subject.papers ?? new Set(subject.topics.map((t) => t.badge).filter(Boolean)).size;
  const stats = (
    [
      ['Topics', subject.topics.length],
      ['Sub-topics', subtopicCount],
      ['Papers', isTodo ? 0 : paperCount],
    ] as const
  ).filter(([, n]) => n > 0);
  const tops = subject.topics;
  const placeholder = tops.length > 1 ? `e.g. ${tops[1].title}, ${tops[tops.length - 1].title}`.toLowerCase() : 'Search topics';

  return (
    <section id="programs" aria-labelledby={`${uid}-heading`} className="section-y relative isolate">
      {/* Decorative backdrop: dotted grid fading to the edges + soft accent glow (no overflow on the section, so sticky still works). */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="syl-dots absolute inset-0" />
        <div className="absolute left-1/2 top-[45%] h-[28rem] w-[min(90vw,56rem)] -translate-x-1/2 rounded-full bg-crimson/10 blur-3xl dark:bg-crimson/[0.12]" />
      </div>
      <div className="container-x">
        <Reveal className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <span className="eyebrow">Syllabus Explorer</span>
            <h2 id={`${uid}-heading`} className="h-section mt-6">
              Every topic, <span className="accent-serif text-crimson">in order.</span>
            </h2>
          </div>
          <p className="lede max-w-md lg:col-span-5 lg:justify-self-end">
            Browse every {level.label} {subject.name} topic in syllabus order, then join the level that fits.
          </p>
        </Reveal>

        <div
          role="tablist"
          aria-label="Qualification level"
          onKeyDown={onTabKey}
          className="relative mt-10 grid w-full grid-cols-3 rounded-full border border-charcoal-900/10 bg-white/70 p-1 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.04] sm:w-auto sm:min-w-[26rem] sm:max-w-max lg:mt-14"
        >
          <span
            aria-hidden
            className="syl-pill absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-full bg-crimson-600 shadow-[0_6px_20px_-6px_rgba(237,41,71,0.7)]"
            style={{ transform: `translateX(${levelIndex * 100}%)` }}
          />
          {syllabus.map((l, i) => (
            <button
              key={l.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              id={tabId(i)}
              role="tab"
              type="button"
              aria-selected={i === levelIndex}
              aria-controls={panelId}
              tabIndex={i === levelIndex ? 0 : -1}
              onClick={() => selectLevel(i)}
              className={`relative z-10 min-h-11 whitespace-nowrap rounded-full px-1 text-[0.875rem] font-semibold transition-colors duration-300 sm:px-6 sm:text-[0.9375rem] ${focusRing} ${
                i === levelIndex
                  ? 'text-white'
                  : 'text-charcoal-700 hover:text-charcoal-900 dark:text-charcoal-200 dark:hover:text-white'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>

        <SubjectPicker subjects={level.subjects} value={subject.id} onChange={selectSubject} />

        <div id={panelId} role="tabpanel" aria-labelledby={tabId(levelIndex)} tabIndex={0} className={`mt-8 grid grid-cols-1 gap-8 rounded-2xl lg:grid-cols-12 lg:gap-10 ${focusRing}`}>
          {/* Programme summary — the content of the old pathway card for this level. */}
          {program && (
            <div key={`${level.id}-${subject.id}`} className="syl-in lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
              <div className="rounded-2xl bg-gradient-to-b from-white/30 via-white/10 to-white/[0.04] p-px shadow-[0_24px_60px_-24px_rgba(10,14,20,0.6)]">
              <div className="overflow-hidden level-card rounded-[calc(1rem-1px)] text-white">
                <div className="relative aspect-[16/9]">
                  <PathwayArt theme={subject.theme} />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950 via-charcoal-950/20 to-transparent dark:from-charcoal-800" />
                  <p className="absolute bottom-4 left-5 text-[0.75rem] font-semibold uppercase tracking-[0.18em] text-white">{program.tag}</p>
                </div>
                <div className="p-5 sm:p-6">
                  <h3 className="font-display text-2xl font-bold tracking-tight">
                    {level.label} <span className="text-white/50">·</span> {subject.name}
                  </h3>
                  {subject.code && <p className="mt-1 font-mono text-[0.8125rem] text-white">Syllabus {subject.code}</p>}
                  {stats.length > 0 && (
                    <dl
                      className="mt-4 grid divide-x divide-white/25 rounded-xl border border-white/25 bg-white/10 py-3 text-center"
                      style={{ gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))` }}
                    >
                      {stats.map(([name, n]) => (
                        <div key={name} className="flex flex-col-reverse px-2">
                          <dt className="mt-0.5 text-[0.75rem] font-medium uppercase tracking-[0.12em] text-white">{name}</dt>
                          <dd className="font-display text-2xl font-bold tabular-nums text-white">
                            <CountUp value={n} />
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  <p className="mt-4 text-[0.9375rem] leading-7 text-white">{describe(level, subject)}</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {program.focus.map((f) => (
                      <li key={f} className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[0.8125rem] font-medium text-white">
                        {f}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 flex flex-col gap-3">
                    <Button
                      href={joinHref(level, subject)}
                      variant="white"
                      className="w-full"
                    >
                      Join this level
                    </Button>
                    <Link
                      to={program.href}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full text-[0.875rem] font-medium text-white underline-offset-4 outline-none hover:text-white hover:underline focus-visible:ring-2 focus-visible:ring-white"
                    >
                      Explore pathway <ArrowUpRight className="h-4 w-4" aria-hidden />
                    </Link>
                  </div>
                </div>
              </div>
              </div>
            </div>
          )}

          <div className="lg:col-span-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label htmlFor={`${uid}-search`} className="text-[0.875rem] font-semibold text-charcoal-900 dark:text-white">
                  {searchAll ? `Search all ${level.label} subjects` : `Search ${label} topics`}
                </label>
                <div className="relative mt-2">
                  <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-charcoal-600 dark:text-charcoal-300" aria-hidden />
                  <input
                    ref={searchRef}
                    id={`${uid}-search`}
                    type="search"
                    value={query}
                    onChange={(e) => onSearch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape' && query) {
                        e.preventDefault();
                        onSearch('');
                      }
                    }}
                    aria-keyshortcuts="/"
                    placeholder={searchAll ? 'Search topics in every subject' : placeholder}
                    className="syl-search h-14 w-full rounded-full border border-charcoal-900/15 bg-white/80 pl-14 pr-16 text-base text-charcoal-900 shadow-sm outline-none backdrop-blur transition-colors placeholder:text-charcoal-500 focus-visible:border-crimson/60 focus-visible:ring-2 focus-visible:ring-crimson/30 dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-charcoal-400"
                  />
                  <div className="absolute right-1.5 top-1/2 -translate-y-1/2">
                    {query ? (
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => {
                          onSearch('');
                          searchRef.current?.focus();
                        }}
                        className={`grid h-11 w-11 place-items-center rounded-full text-charcoal-600 transition-colors hover:bg-charcoal-900/[0.06] hover:text-charcoal-900 dark:text-charcoal-300 dark:hover:bg-white/10 dark:hover:text-white ${focusRing}`}
                      >
                        <X className="h-4 w-4" aria-hidden />
                      </button>
                    ) : (
                      <kbd
                        aria-hidden
                        className="mr-3 hidden rounded-md border border-charcoal-900/15 bg-charcoal-900/[0.04] px-2 py-0.5 font-mono text-[0.75rem] text-charcoal-600 sm:inline-block dark:border-white/15 dark:bg-white/[0.06] dark:text-charcoal-300"
                      >
                        /
                      </kbd>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button
                type="button"
                role="switch"
                aria-checked={searchAll}
                disabled={isTodo}
                onClick={() => {
                  setAllSubjects((v) => !v);
                  setOpenId(null);
                }}
                className={`inline-flex min-h-11 items-center gap-2.5 rounded-full text-[0.875rem] font-medium text-charcoal-700 disabled:cursor-not-allowed dark:text-charcoal-200 ${focusRing}`}
              >
                <span aria-hidden className={`relative h-5 w-9 rounded-full transition-colors ${searchAll ? 'bg-crimson-600' : 'bg-charcoal-900/20 dark:bg-white/20'}`}>
                  <span className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${searchAll ? 'translate-x-4' : ''}`} />
                </span>
                Search all subjects
              </button>
            </div>

            <div aria-live="polite" className="mt-2 flex flex-wrap items-center gap-2">
              <span className={chip}>{label}</span>
              {subject.topics.length > 0 && <span className={chip}>{subject.topics.length} topics</span>}
              {subtopicCount > 0 && <span className={chip}>{subtopicCount} sub-topics</span>}
              {q && searchAll && (
                <span className={chipAccent}>
                  {allResults.length} topic{allResults.length === 1 ? '' : 's'} across subjects match “{q}”
                </span>
              )}
              {q && !searchAll && (
                <span className={chipAccent}>
                  {matchCount} of {subject.topics.length} match “{q}”
                </span>
              )}
            </div>

            {searchAll && q ? (
              allResults.length ? (
                <ul className="tab-fade mt-5 grid gap-2">
                  {allResults.map(({ subject: s, topic, hits }) => {
                    const I = SUBJECT_ICONS[s.icon];
                    return (
                      <li key={`${s.id}-${topic.id}`}>
                        <button
                          type="button"
                          onClick={() => jumpTo(s.id, topic.id)}
                          className={`flex min-h-11 w-full flex-wrap items-center gap-x-3 gap-y-1.5 rounded-2xl border border-charcoal-900/10 bg-white/75 px-4 py-3 text-left backdrop-blur transition-colors hover:border-crimson/50 dark:border-white/10 dark:bg-white/[0.04] ${focusRing}`}
                        >
                          <span className={`${chip} gap-1.5`}>
                            <I className="h-3.5 w-3.5" aria-hidden /> {subjectLabel(s)}
                          </span>
                          <span className="font-display font-semibold text-charcoal-900 dark:text-white">{highlight(topic.title, q)}</span>
                          {hits.length > 0 && (
                            <span className="w-full text-[0.8125rem] text-charcoal-600 dark:text-charcoal-300">
                              {hits.slice(0, 3).map((h, i) => (
                                <span key={h}>
                                  {i > 0 && ' · '}
                                  {highlight(h, q)}
                                </span>
                              ))}
                              {hits.length > 3 && ` · +${hits.length - 3} more`}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="tab-fade mt-5 rounded-2xl border border-dashed border-charcoal-900/15 bg-white/50 p-8 text-center dark:border-white/15 dark:bg-white/[0.03]">
                  <p className="font-display text-lg font-semibold text-charcoal-900 dark:text-white">No {level.label} topics match “{q}”, yet.</p>
                  <p className="mx-auto mt-2 max-w-md text-[0.9375rem] text-charcoal-600 dark:text-charcoal-300">
                    Some subjects’ topic lists are still being added. The AI Tutor can help in the meantime.
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2">
                    <button type="button" onClick={() => onSearch('')} className={`${footBtn} ${focusRing}`}>
                      Clear search
                    </button>
                    <Link to={AI_TUTOR_HREF} className={`${footBtnAccent} ${focusRing}`}>
                      <Sparkles className="h-4 w-4" aria-hidden /> Ask the AI Tutor
                    </Link>
                  </div>
                </div>
              )
            ) : isTodo ? (
              <ComingSoon level={level} subject={subject} />
            ) : q && matchCount === 0 ? (
              <div className="tab-fade mt-5 rounded-2xl border border-dashed border-charcoal-900/15 bg-white/50 p-8 text-center dark:border-white/15 dark:bg-white/[0.03]">
                <p className="font-display text-lg font-semibold text-charcoal-900 dark:text-white">Nothing matches “{q}”, yet.</p>
                <p className="mx-auto mt-2 max-w-md text-[0.9375rem] text-charcoal-600 dark:text-charcoal-300">
                  Try a broader word, or ask the AI Tutor. It knows the whole {label} syllabus.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  <button type="button" onClick={() => onSearch('')} className={`${footBtn} ${focusRing}`}>
                    Clear search
                  </button>
                  <Link to={AI_TUTOR_HREF} className={`${footBtnAccent} ${focusRing}`}>
                    <Sparkles className="h-4 w-4" aria-hidden /> Ask the AI Tutor
                  </Link>
                </div>
              </div>
            ) : (
              <div
                ref={gridRef}
                key={`${level.id}-${subject.id}`}
                className={`mt-5 grid grid-cols-1 items-start gap-3 sm:grid-cols-2 ${switched ? 'tab-fade' : `syl-grid${inView ? ' is-on' : ''}`}`}
              >
                {/* Each column is its own list, so an expanding card only pushes cards below it in the same column. */}
                {(wide ? [rows.slice(0, Math.ceil(rows.length / 2)), rows.slice(Math.ceil(rows.length / 2))] : [rows]).map((col, c) => (
                  <ul key={c} className="flex flex-col gap-3">
                    {col.map(({ topic, index, matches, isMatch }) => (
                      <TopicCard
                        key={topic.id}
                        topic={topic}
                        theme={subject.theme}
                        index={index}
                        max={maxSub}
                        query={q}
                        matches={matches}
                        dimmed={!isMatch}
                        open={openId === topic.id}
                        onToggle={() => setOpenId((id) => (id === topic.id ? null : topic.id))}
                      />
                    ))}
                  </ul>
                ))}
              </div>
            )}

            <div className="mt-6 flex flex-col gap-3 pt-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              {subject.syllabusUrl ? (
                <a href={subject.syllabusUrl} target="_blank" rel="noopener noreferrer" className={`${footBtn} ${focusRing}`}>
                  <FileText className="h-4 w-4" aria-hidden /> Download syllabus (PDF)
                </a>
              ) : (
                <span className="inline-flex min-h-11 items-center gap-2 text-[0.875rem] text-charcoal-600 dark:text-charcoal-300">
                  <FileText className="h-4 w-4 shrink-0" aria-hidden /> Official {label} syllabus PDF: link coming soon.
                </span>
              )}
              <Link to={AI_TUTOR_HREF} className={`group ${footBtnAccent} ${focusRing}`}>
                <Sparkles className="h-4 w-4" aria-hidden /> Ask the AI Tutor about any topic
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
              </Link>
            </div>
          </div>
        </div>

        {/* The old "Subject-Specific Programs" card, kept as a compact note. */}
        {subjectProgram && (
          <div className="mt-10 flex flex-col gap-4 rounded-2xl border border-charcoal-900/10 bg-white/60 p-5 dark:border-white/10 dark:bg-charcoal-800/40 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <p className="label-caps text-crimson-600 dark:text-crimson-400">{subjectProgram.tag}</p>
              <p className="mt-1 font-display text-lg font-semibold text-charcoal-900 dark:text-white">{subjectProgram.title}</p>
              <p className="mt-1 max-w-2xl text-[0.9375rem] text-charcoal-600 dark:text-charcoal-300">{subjectProgram.description}</p>
            </div>
            <Button href={subjectProgram.href} variant="outline">
              Explore subject programmes
            </Button>
          </div>
        )}
      </div>
      <CtaBand
        className="mt-14 sm:mt-20"
        eyebrow="O Level · AS &amp; A Level"
        headline="Found your subject?"
        accent="subject"
        primary={{ label: 'Apply now', href: applyHref() }}
        body="Apply for O Level or A Level classes and choose your teacher. Admissions will confirm fees and class times." />
    </section>
  );
}

/** TODO: replace with the academy's WhatsApp / contact link for subject questions. */
const ASK_SUBJECT_HREF = '/contact';

function ComingSoon({ level, subject }: { level: LevelSyllabus; subject: SyllabusSubject }) {
  const Icon = SUBJECT_ICONS[subject.icon];
  return (
    <div className="tab-fade mt-5 rounded-2xl border border-charcoal-900/10 bg-white/75 p-6 text-center shadow-[0_14px_34px_-20px_rgba(10,14,20,0.4)] backdrop-blur dark:border-white/10 dark:bg-white/[0.04] sm:p-10">
      <span aria-hidden className="relative mx-auto block aspect-[16/7] max-w-sm overflow-hidden rounded-xl lg:hidden">
        <PathwayArt theme={subject.theme} />
      </span>
      <span aria-hidden className="mx-auto mt-4 grid h-12 w-12 place-items-center rounded-2xl border border-crimson/25 bg-crimson/10 text-crimson-600 dark:text-crimson-300 lg:mt-0">
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-4 font-display text-xl font-semibold text-charcoal-900 dark:text-white">
        {level.label} {subject.name}: topic list coming soon
      </p>
      <p className="mx-auto mt-2 max-w-md text-[0.9375rem] text-charcoal-600 dark:text-charcoal-300">
        We’re adding the full {subject.name} syllabus here. Ask us about this subject and we’ll walk you through it.
      </p>
      <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
        <Button href={joinHref(level, subject)}>Join this level</Button>
        <Link to={ASK_SUBJECT_HREF} className={`${footBtn} ${focusRing}`}>
          Ask about this subject
        </Link>
      </div>
    </div>
  );
}

const TOPIC_ICONS: Record<string, ReactNode> = {
  coordinate: <path d="M4 3v17h17M7.5 15.5l4-4.5 3 2.5 5-6.5" />,
  trigonometry: <path d="M4 20h16L4 5zM4 15.5a4.5 4.5 0 0 1 4.5 4.5" />,
  vectors: <path d="M5 19 19 5M11 5h8v8M5 13v6h6" />,
  probability: <path d="M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM8.5 8.5h.01M15.5 15.5h.01M12 12h.01" />,
  statistics: <path d="M3 20h18M7 20v-6M12 20V7M17 20v-9" />,
  mensuration: <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12 4 7.5" />,
  geometry: <path d="M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16zM12 4l6.9 12H5.1z" />,
  algebra: <path d="M4 4c2 11 5 14 8 14s6-3 8-14M3 21h18" />,
  number: <path d="M10 3 8 21M16 3l-2 18M4 9h16M3 15h16" />,
  mechanics: <path d="M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM15 12h6M18.5 9.5 21 12l-2.5 2.5M12 9V3" />,
  calculus: <path d="M15 3.5c-2-1-4 0-4 3v11c0 3-2 4-4 3" />,
  generic: <path d="M12 7v13M3 5.5h6a3 3 0 0 1 3 3V20a2.5 2.5 0 0 0-2.5-2.5H3zM21 5.5h-6a3 3 0 0 0-3 3V20a2.5 2.5 0 0 1 2.5-2.5H21z" />,
};

/** Keyword → icon, per subject theme, so a non-maths topic never borrows a maths icon. Add maps as subjects get topics. */
const TOPIC_KEYWORDS: Partial<Record<SubjectTheme, [RegExp, string][]>> = {
  maths: [
    [/coordinate/i, 'coordinate'],
    [/trig/i, 'trigonometry'],
    [/vector|transform/i, 'vectors'],
    [/probab/i, 'probability'],
    [/statist/i, 'statistics'],
    [/mensuration/i, 'mensuration'],
    [/geometry/i, 'geometry'],
    [/algebra/i, 'algebra'],
    [/number/i, 'number'],
    [/mechanic/i, 'mechanics'],
    [/pure|calculus/i, 'calculus'],
  ],
};

function TopicIcon({ topic, theme, className = 'h-5 w-5' }: { topic: SyllabusTopic; theme?: SubjectTheme; className?: string }) {
  const key =
    (topic.icon && topic.icon in TOPIC_ICONS ? topic.icon : undefined) ??
    (theme && TOPIC_KEYWORDS[theme]?.find(([re]) => re.test(topic.title))?.[1]) ??
    'generic';
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {TOPIC_ICONS[key]}
    </svg>
  );
}

function TopicCard({
  topic,
  theme,
  index,
  max,
  query,
  matches,
  dimmed,
  open,
  onToggle,
}: {
  topic: SyllabusTopic;
  theme?: SubjectTheme;
  index: number;
  max: number;
  query: string;
  matches: number;
  dimmed: boolean;
  open: boolean;
  onToggle: () => void;
}) {
  const id = useId();
  const cardRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const num = String(index + 1).padStart(2, '0');
  const long = topic.subtopics.length > 10;

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  }

  function toggle() {
    const opening = !open;
    onToggle();
    if (!opening) return;
    // After the expand finishes, bring the card into view only if part of it is off-screen.
    window.setTimeout(() => {
      const el = cardRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.top >= 0 && r.bottom <= window.innerHeight) return;
      el.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
    }, 380);
  }

  return (
    <li style={{ '--i': index } as CSSProperties} className="syl-li">
      <div
        ref={cardRef}
        onPointerMove={onPointerMove}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && open) {
            e.stopPropagation();
            onToggle();
            btnRef.current?.focus();
          }
        }}
        className={`syl-card relative scroll-mt-28 overflow-hidden rounded-2xl border bg-white/75 backdrop-blur hover:border-crimson/50 dark:bg-white/[0.04] ${
          open
            ? 'border-crimson/60 shadow-[0_0_0_1px_rgba(237,41,71,0.18),0_18px_44px_-18px_rgba(237,41,71,0.45)] dark:bg-white/[0.06]'
            : 'border-charcoal-900/10 shadow-[0_1px_2px_rgba(10,14,20,0.04),0_14px_34px_-20px_rgba(10,14,20,0.4)] dark:border-white/10'
        } ${dimmed ? 'opacity-50 focus-within:opacity-100 hover:opacity-100' : ''}`}
      >
        <h4 className="relative">
          <button
            ref={btnRef}
            type="button"
            id={`${id}-btn`}
            aria-expanded={open}
            aria-controls={`${id}-panel`}
            onClick={toggle}
            className={`flex min-h-11 w-full items-center gap-3 rounded-2xl p-4 text-left sm:gap-4 sm:p-5 ${focusRing}`}
          >
            {/* One left-hand marker: index badge with the topic icon tucked into its corner. */}
            <span aria-hidden className="relative shrink-0">
              <span
                className={`grid h-10 w-10 place-items-center rounded-xl border font-mono font-semibold tabular-nums transition-colors ${
                  num.length > 2 ? 'text-[0.6875rem]' : 'text-[0.8125rem]'
                } ${
                  open
                    ? 'border-crimson bg-crimson-600 text-white'
                    : 'border-crimson/30 bg-crimson/[0.08] text-crimson-700 dark:bg-crimson/15 dark:text-crimson-200'
                }`}
              >
                {num}
              </span>
              <span className="absolute -bottom-1.5 -right-1.5 grid h-5 w-5 place-items-center rounded-full border border-crimson/30 bg-white text-crimson-600 shadow-sm dark:bg-charcoal-800 dark:text-crimson-300">
                <TopicIcon topic={topic} theme={theme} className="h-3 w-3" />
              </span>
            </span>
            <span className="min-w-0 flex-1">
              {topic.badge && <span className="label-caps block text-charcoal-600 dark:text-charcoal-300">{topic.badge}</span>}
              <span className="block font-display text-[1.0625rem] font-semibold leading-snug text-charcoal-900 dark:text-white">{highlight(topic.title, query)}</span>
              <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <span className={chip}>{topic.subtopics.length} sub-topics</span>
                {query && matches > 0 && (
                  <span className={chipAccent}>
                    {matches} match{matches === 1 ? '' : 'es'}
                  </span>
                )}
              </span>
              <span aria-hidden className="mt-2.5 block h-[3px] overflow-hidden rounded-full bg-charcoal-900/[0.06] dark:bg-white/[0.07]">
                <span
                  className="block h-full origin-left rounded-full bg-crimson/60"
                  style={{ transform: `scaleX(${topic.subtopics.length / max})` }}
                />
              </span>
            </span>
            <span
              aria-hidden
              className={`ml-1 grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-colors ${
                open ? 'border-crimson/50 bg-crimson/10 text-crimson-600 dark:text-crimson-300' : 'border-charcoal-900/10 text-charcoal-600 dark:border-white/10 dark:text-charcoal-300'
              }`}
            >
              <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
            </span>
          </button>
        </h4>
        <div className="syl-acc" data-open={open}>
          <div id={`${id}-panel`} role="region" aria-labelledby={`${id}-btn`} className="syl-acc-inner min-h-0 overflow-hidden">
            <ol
              tabIndex={long ? 0 : undefined}
              aria-label={long ? `${topic.title} sub-topics` : undefined}
              className={`mx-4 mb-4 divide-y divide-charcoal-900/[0.06] border-t border-charcoal-900/10 pt-2 dark:divide-white/[0.06] dark:border-white/10 sm:mx-5 ${
                long ? `syl-scroll max-h-[26rem] overflow-y-auto pr-1 ${focusRing}` : ''
              }`}
            >
              {topic.subtopics.map((s, i) => (
                <li
                  key={s}
                  className="flex items-baseline gap-3 rounded-lg px-2 py-2.5 text-[0.9375rem] text-charcoal-800 transition-colors hover:bg-crimson/[0.06] hover:text-charcoal-900 dark:text-charcoal-100 dark:hover:bg-crimson/10 dark:hover:text-white"
                >
                  <span aria-hidden className="w-9 shrink-0 font-mono text-[0.75rem] tabular-nums text-charcoal-600 dark:text-charcoal-400">
                    {index + 1}.{i + 1}
                  </span>
                  <span>{highlight(s, query)}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </li>
  );
}
