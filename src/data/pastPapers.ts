/**
 * Past Paper Hub data (/past-papers).
 *
 * HOW TO ADD PAPERS
 * 1. Preferred (one entry per paper): fill `qpUrl`, `msUrl`, `erUrl`, `downloadUrl` and the
 *    descriptive fields (`title`, `topicLabel`, `durationMin`, `marks`, `topics`).
 * 2. Legacy (one entry per file) still works: give `type: 'qp' | 'ms' | 'er'` and `url`.
 *    Entries with the same code + year + session + paper + variant are merged into one paper.
 * 3. `id` must be unique, e.g. `9709-s25-32` (s = May/Jun, w = Oct/Nov, m = Feb/Mar).
 * 4. URLs must be files Aark owns/licenses or official Cambridge links. Never scrape or rehost
 *    Cambridge files. "#" (PLACEHOLDER_URL) or an empty value = "not linked yet" (button disabled).
 * 5. For AS & A Level set `stage` ('AS' | 'A2') so the hub can list AS and A2 separately.
 * 6. Keep this file small (< ~20 KB); move to JSON/Supabase when it grows.
 *
 * TODO: every URL below is a placeholder; durations/marks follow the published syllabus
 * timings as best known — verify against the current Cambridge syllabus documents.
 */

export type PaperLevel = 'O Level' | 'IGCSE' | 'AS & A Level';
export type PaperSession = 'Feb/Mar' | 'May/Jun' | 'Oct/Nov';
export type PaperType = 'qp' | 'ms' | 'er';

export type PastPaper = {
  id: string;
  level: PaperLevel;
  subject: string;
  code: string;
  year: number;
  session: PaperSession;
  paper: number;
  variant: number;
  /** AS or A2 component (AS & A Level only). */
  stage?: 'AS' | 'A2';
  title?: string;
  /** Short topic/component name, shown as the subtitle (e.g. "Pure Mathematics 3"). */
  topicLabel?: string;
  durationMin?: number;
  marks?: number;
  topics?: string[];
  qpUrl?: string;
  msUrl?: string;
  erUrl?: string;
  downloadUrl?: string;
  /** @deprecated legacy one-entry-per-file shape — use qpUrl/msUrl/erUrl instead. */
  type?: PaperType;
  /** @deprecated legacy one-entry-per-file shape. */
  url?: string;
};

export const PAPER_LEVELS: PaperLevel[] = ['O Level', 'IGCSE', 'AS & A Level'];
export const PAPER_SESSIONS: PaperSession[] = ['Feb/Mar', 'May/Jun', 'Oct/Nov'];
export const PAPER_TYPES: { value: PaperType; label: string }[] = [
  { value: 'qp', label: 'Question Paper' },
  { value: 'ms', label: 'Mark Scheme' },
  { value: 'er', label: 'Examiner Report' },
];

/** Placeholder link used until real files are hosted. */
export const PLACEHOLDER_URL = '#';

const TODO = PLACEHOLDER_URL;
const files = { qpUrl: TODO, msUrl: TODO, erUrl: TODO, downloadUrl: TODO }; // TODO: real links

const om = { level: 'O Level', subject: 'Mathematics', code: '4024' } as const;
const ig = { level: 'IGCSE', subject: 'Mathematics', code: '0580' } as const;
const al = { level: 'AS & A Level', subject: 'Mathematics', code: '9709' } as const;

export type PaperSubjectTheme = 'maths' | 'physics' | 'chemistry' | 'biology' | 'language' | 'commerce' | 'computing';
export type PaperSubject = {
  /** URL id (?subject=). Papers link to a subject by `PastPaper.subject` === `name`. */
  id: string;
  name: string;
  theme: PaperSubjectTheme;
  /** 'todo' = no papers entered yet (shows "Papers coming soon"). The hub also derives this per level from the data. */
  status: 'ready' | 'todo';
};

/**
 * Subjects shown in the hub. Every paper's `subject` must match one `name` here; its `code` is on the paper.
 * TODO: confirm which subjects Aark offers at each level, and add papers only from official/licensed sources.
 */
export const PAPER_SUBJECTS: PaperSubject[] = [
  { id: 'mathematics', name: 'Mathematics', theme: 'maths', status: 'ready' },
  { id: 'english', name: 'English', theme: 'language', status: 'todo' },
  { id: 'urdu', name: 'Urdu', theme: 'language', status: 'todo' },
  { id: 'physics', name: 'Physics', theme: 'physics', status: 'todo' },
  { id: 'chemistry', name: 'Chemistry', theme: 'chemistry', status: 'todo' },
  { id: 'biology', name: 'Biology', theme: 'biology', status: 'todo' },
  { id: 'accounting', name: 'Accounting', theme: 'commerce', status: 'todo' },
  { id: 'business-studies', name: 'Business Studies', theme: 'commerce', status: 'todo' },
  { id: 'computer-science', name: 'Computer Science', theme: 'computing', status: 'todo' },
  { id: 'economics', name: 'Economics', theme: 'commerce', status: 'todo' },
];

export const pastPapers: PastPaper[] = [
  // O Level Mathematics 4024 — TODO verify durations/marks
  { id: '4024-s25-11', ...om, year: 2025, session: 'May/Jun', paper: 1, variant: 1, title: 'Paper 1', topicLabel: 'Non-calculator', durationMin: 120, marks: 100, topics: ['Number', 'Algebra and graphs', 'Geometry'], ...files },
  { id: '4024-s25-22', ...om, year: 2025, session: 'May/Jun', paper: 2, variant: 2, title: 'Paper 2', topicLabel: 'Calculator', durationMin: 120, marks: 100, topics: ['Trigonometry', 'Statistics', 'Mensuration'], ...files },
  { id: '4024-w24-12', ...om, year: 2024, session: 'Oct/Nov', paper: 1, variant: 2, title: 'Paper 1', topicLabel: 'Non-calculator', durationMin: 120, marks: 100, topics: ['Number', 'Probability'], ...files },
  { id: '4024-s24-21', ...om, year: 2024, session: 'May/Jun', paper: 2, variant: 1, title: 'Paper 2', topicLabel: 'Calculator', durationMin: 120, marks: 100, topics: ['Transformations and vectors', 'Coordinate geometry'], ...files },
  { id: '4024-w23-11', ...om, year: 2023, session: 'Oct/Nov', paper: 1, variant: 1, title: 'Paper 1', topicLabel: 'Non-calculator', durationMin: 120, marks: 100, topics: ['Algebra and graphs', 'Geometry'], ...files },

  // IGCSE Mathematics 0580 (Extended) — TODO verify durations/marks
  { id: '0580-s25-22', ...ig, year: 2025, session: 'May/Jun', paper: 2, variant: 2, title: 'Paper 2', topicLabel: 'Non-calculator (Extended)', durationMin: 120, marks: 100, topics: ['Number', 'Algebra and graphs'], ...files },
  { id: '0580-s25-42', ...ig, year: 2025, session: 'May/Jun', paper: 4, variant: 2, title: 'Paper 4', topicLabel: 'Calculator (Extended)', durationMin: 120, marks: 100, topics: ['Mensuration', 'Trigonometry', 'Statistics'], ...files },
  { id: '0580-m25-42', ...ig, year: 2025, session: 'Feb/Mar', paper: 4, variant: 2, title: 'Paper 4', topicLabel: 'Calculator (Extended)', durationMin: 120, marks: 100, topics: ['Transformations and vectors', 'Probability'], ...files },
  { id: '0580-w24-41', ...ig, year: 2024, session: 'Oct/Nov', paper: 4, variant: 1, title: 'Paper 4', topicLabel: 'Calculator (Extended)', durationMin: 120, marks: 100, topics: ['Algebra and graphs', 'Coordinate geometry'], ...files },
  { id: '0580-s24-22', ...ig, year: 2024, session: 'May/Jun', paper: 2, variant: 2, title: 'Paper 2', topicLabel: 'Non-calculator (Extended)', durationMin: 120, marks: 100, topics: ['Number', 'Geometry'], ...files },

  // AS & A Level Mathematics 9709 — TODO verify durations/marks
  { id: '9709-s25-32', ...al, stage: 'A2', year: 2025, session: 'May/Jun', paper: 3, variant: 2, title: 'Paper 3', topicLabel: 'Pure Mathematics 3', durationMin: 110, marks: 75, topics: ['Complex numbers', 'Vectors', 'Differential equations'], ...files },
  { id: '9709-s25-62', ...al, stage: 'A2', year: 2025, session: 'May/Jun', paper: 6, variant: 2, title: 'Paper 6', topicLabel: 'Probability & Statistics 2', durationMin: 75, marks: 50, topics: ['The Poisson distribution', 'Hypothesis tests'], ...files },
  { id: '9709-s25-12', ...al, stage: 'AS', year: 2025, session: 'May/Jun', paper: 1, variant: 2, title: 'Paper 1', topicLabel: 'Pure Mathematics 1', durationMin: 110, marks: 75, topics: ['Quadratics', 'Functions', 'Differentiation'], ...files },
  { id: '9709-w24-31', ...al, stage: 'A2', year: 2024, session: 'Oct/Nov', paper: 3, variant: 1, title: 'Paper 3', topicLabel: 'Pure Mathematics 3', durationMin: 110, marks: 75, topics: ['Integration', 'Numerical solution of equations'], ...files },
  { id: '9709-w24-42', ...al, stage: 'A2', year: 2024, session: 'Oct/Nov', paper: 4, variant: 2, title: 'Paper 4', topicLabel: 'Mechanics', durationMin: 75, marks: 50, topics: ['Forces and equilibrium', 'Energy, work and power'], ...files },
  { id: '9709-s24-52', ...al, stage: 'AS', year: 2024, session: 'May/Jun', paper: 5, variant: 2, title: 'Paper 5', topicLabel: 'Probability & Statistics 1', durationMin: 75, marks: 50, topics: ['Permutations and combinations', 'The normal distribution'], ...files },
];
