import { PAPER_SESSIONS, PAPER_SUBJECTS, PLACEHOLDER_URL, type PaperSession, type PaperSubject, type PastPaper } from '@/data/pastPapers';

/** One paper (one sitting of one component/variant) with all of its files. */
export type Paper = Omit<PastPaper, 'type' | 'url'> & { key: string };

export type HubLevelId = 'o-level' | 'igcse' | 'as' | 'a2';
export const HUB_LEVELS: { id: HubLevelId; label: string }[] = [
  { id: 'o-level', label: 'O Level' },
  { id: 'igcse', label: 'IGCSE' },
  { id: 'as', label: 'AS Level' },
  { id: 'a2', label: 'A2 Level' },
];

export const SESSION_LABEL: Record<PaperSession, string> = { 'Feb/Mar': 'Feb/March', 'May/Jun': 'May/June', 'Oct/Nov': 'Oct/Nov' };

const FILE_KEY = { qp: 'qpUrl', ms: 'msUrl', er: 'erUrl' } as const;

/** Merge legacy one-entry-per-file data and new one-entry-per-paper data into papers. */
export function normalizePapers(entries: PastPaper[]): Paper[] {
  const byKey = new Map<string, Paper>();
  for (const e of entries) {
    const key = `${e.code}-${e.year}-${e.session}-${e.paper}${e.variant}`;
    const { type, url, ...rest } = e;
    const existing = byKey.get(key);
    const merged: Paper = existing ? { ...existing, ...Object.fromEntries(Object.entries(rest).filter(([, v]) => v !== undefined)), key } : { ...rest, key };
    if (type && url && !merged[FILE_KEY[type]]) merged[FILE_KEY[type]] = url;
    if (existing) merged.id = existing.id;
    byKey.set(key, merged);
  }
  return [...byKey.values()];
}

/** True when a file URL is real (not empty or the "#" placeholder). */
export const isLinked = (url?: string) => Boolean(url && url !== PLACEHOLDER_URL);

export function hubLevelOf(p: Paper): HubLevelId {
  if (p.level === 'O Level') return 'o-level';
  if (p.level === 'IGCSE') return 'igcse';
  return p.stage === 'AS' ? 'as' : 'a2';
}

/** Subject id for a paper (matched by name against PAPER_SUBJECTS). */
export const subjectIdOf = (p: Pick<Paper, 'subject'>) =>
  PAPER_SUBJECTS.find((s) => s.name.toLowerCase() === p.subject.toLowerCase())?.id ?? p.subject.toLowerCase().replace(/\s+/g, '-');

/** levels[] -> subjects[] -> papers[]: every seeded subject for a level, with its papers and codes; no papers = 'todo'. */
export function subjectsForLevel(papers: Paper[], level: HubLevelId): (PaperSubject & { papers: Paper[]; codes: string[] })[] {
  const atLevel = papers.filter((p) => hubLevelOf(p) === level);
  return PAPER_SUBJECTS.map((s) => {
    const list = atLevel.filter((p) => subjectIdOf(p) === s.id);
    return { ...s, status: list.length ? 'ready' : 'todo', papers: list, codes: [...new Set(list.map((p) => p.code))] };
  });
}

const sessionRank = (s: PaperSession) => PAPER_SESSIONS.indexOf(s);

/** Newest first: year, then session (Oct/Nov > May/Jun > Feb/Mar), then paper/variant. */
export function sortNewest(papers: Paper[]) {
  return [...papers].sort(
    (a, b) => b.year - a.year || sessionRank(b.session) - sessionRank(a.session) || a.paper - b.paper || a.variant - b.variant,
  );
}

/** Sidebar subtitle + count for a level, e.g. "9709 · P3, P6, P4". */
export function levelSummary(papers: Paper[], level: HubLevelId) {
  const list = papers.filter((p) => hubLevelOf(p) === level);
  const codes = [...new Set(list.map((p) => p.code))];
  const comps = [...new Set(sortNewest(list).map((p) => `P${p.paper}`))];
  return { count: list.length, subtitle: list.length ? `${codes.join(', ')} · ${comps.join(', ')}` : 'Coming soon' };
}

export const sessionsIn = (papers: Paper[]) => PAPER_SESSIONS.filter((s) => papers.some((p) => p.session === s));
export const yearsIn = (papers: Paper[]) => [...new Set(papers.map((p) => p.year))].sort((a, b) => b - a);

/** "9709/32" — the component/variant code printed on the paper. */
/** Cambridge component code: 9709/31 (paper 3, variant 1), or 2059/01 for single-variant papers (variant 0). */
export const fileCode = (p: Paper) => `${p.code}/${p.variant === 0 ? `0${p.paper}` : `${p.paper}${p.variant}`}`;

/** "1h 50m" / "45m"; null when unknown. */
export function formatDuration(min?: number) {
  if (!min) return null;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h}h${m ? ` ${m}m` : ''}` : `${m}m`;
}

/** Case-insensitive search over title, topic label, topics, syllabus/file code and session; every word must match. */
export function searchPapers(papers: Paper[], query: string) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return papers;
  return papers.filter((p) => {
    const hay = [p.title, p.topicLabel, p.subject, ...(p.topics ?? []), p.code, fileCode(p), `${p.session} ${p.year}`, SESSION_LABEL[p.session]]
      .filter(Boolean)
      .join(' · ')
      .toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

/** Group by topic (a paper with several topics appears under each). Sorted by topic name. */
export function groupByTopic(papers: Paper[]) {
  const map = new Map<string, Paper[]>();
  for (const p of papers) for (const t of p.topics ?? []) map.set(t, [...(map.get(t) ?? []), p]);
  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
}

export const SESSION_SLUG: Record<PaperSession, string> = { 'Feb/Mar': 'feb-mar', 'May/Jun': 'may-jun', 'Oct/Nov': 'oct-nov' };
const SLUG_SESSION = Object.fromEntries(Object.entries(SESSION_SLUG).map(([k, v]) => [v, k])) as Record<string, PaperSession>;

export type HubFilters = { level: HubLevelId; sessions: PaperSession[]; year: number | null; q: string };

/** Read filters from the URL; unknown values fall back to defaults. */
export function filtersFromParams(params: URLSearchParams, defaults: { level: HubLevelId; sessions: PaperSession[] }): HubFilters {
  const level = HUB_LEVELS.find((l) => l.id === params.get('level'))?.id ?? defaults.level;
  const fromUrl = (params.get('session') ?? '')
    .split(',')
    .map((s) => SLUG_SESSION[s])
    .filter((s): s is PaperSession => Boolean(s) && defaults.sessions.includes(s));
  const year = Number(params.get('year')) || null;
  return { level, sessions: params.has('session') ? fromUrl : defaults.sessions, year, q: params.get('q') ?? '' };
}

/** Write filters to the URL, omitting defaults so shared links stay short. */
export function filtersToParams(f: HubFilters, defaults: { level: HubLevelId; sessions: PaperSession[] }) {
  const out = new URLSearchParams();
  if (f.level !== defaults.level) out.set('level', f.level);
  if (f.sessions.length !== defaults.sessions.length) out.set('session', f.sessions.map((s) => SESSION_SLUG[s]).join(','));
  if (f.year) out.set('year', String(f.year));
  if (f.q.trim()) out.set('q', f.q.trim());
  return out;
}
