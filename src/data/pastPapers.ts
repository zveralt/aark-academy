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
 * The papers below are the June 2024 Mathematics papers that Cambridge publishes on its own
 * syllabus pages (cambridgeinternational.org → syllabus → Past papers). Links point at
 * Cambridge's files; nothing is rehosted. Durations and marks are read from each cover page.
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

const CIE = 'https://www.cambridgeinternational.org/Images/';
/** Official Cambridge question paper + mark scheme (+ examiner report) for one paper. */
const files = (qp: string, ms: string, er: string) => ({
  qpUrl: CIE + qp,
  msUrl: CIE + ms,
  erUrl: CIE + er,
  downloadUrl: CIE + qp,
});
const OL_ER = '526135-june-2024-examiner-report.pdf';
const IG_ER = '569918-june-2024-examiner-report.pdf';
const AL_ER = '567737-june-2024-examiner-report.pdf';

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

const jun24 = { year: 2024, session: 'May/Jun', variant: 1 } as const;

export const pastPapers: PastPaper[] = [
  // O Level Mathematics 4024 — June 2024
  { id: '4024-s24-11', ...om, ...jun24, paper: 1, title: 'Paper 1', topicLabel: 'Non-calculator', durationMin: 120, marks: 80, topics: ['Number', 'Algebra and graphs', 'Geometry', 'Statistics'], ...files('526141-june-2024-question-paper-11.pdf', '526137-june-2024-mark-scheme-paper-11.pdf', OL_ER) },
  { id: '4024-s24-21', ...om, ...jun24, paper: 2, title: 'Paper 2', topicLabel: 'Calculator', durationMin: 150, marks: 100, topics: ['Mensuration', 'Trigonometry', 'Transformations and vectors', 'Probability'], ...files('526143-june-2024-question-paper-21.pdf', '526138-june-2024-mark-scheme-paper-21.pdf', OL_ER) },

  // IGCSE Mathematics 0580 — June 2024
  { id: '0580-s24-11', ...ig, ...jun24, paper: 1, title: 'Paper 1', topicLabel: 'Core', durationMin: 60, marks: 56, topics: ['Number', 'Algebra and graphs', 'Geometry'], ...files('569923-june-2024-question-paper-11.pdf', '569919-june-2024-mark-scheme-paper-11.pdf', IG_ER) },
  { id: '0580-s24-21', ...ig, ...jun24, paper: 2, title: 'Paper 2', topicLabel: 'Extended', durationMin: 90, marks: 70, topics: ['Number', 'Algebra and graphs', 'Coordinate geometry'], ...files('569924-june-2024-question-paper-21.pdf', '569920-june-2024-mark-scheme-paper-21.pdf', IG_ER) },
  { id: '0580-s24-31', ...ig, ...jun24, paper: 3, title: 'Paper 3', topicLabel: 'Core', durationMin: 120, marks: 104, topics: ['Mensuration', 'Trigonometry', 'Statistics', 'Probability'], ...files('569925-june-2024-question-paper-31.pdf', '569921-june-2024-mark-scheme-paper-31.pdf', IG_ER) },
  { id: '0580-s24-41', ...ig, ...jun24, paper: 4, title: 'Paper 4', topicLabel: 'Extended', durationMin: 150, marks: 130, topics: ['Functions', 'Transformations and vectors', 'Statistics', 'Probability'], ...files('671439-june-2024-question-paper-41.pdf', '671437-june-2024-mark-scheme-paper-41.pdf', IG_ER) },

  // AS & A Level Mathematics 9709 — June 2024
  { id: '9709-s24-11', ...al, ...jun24, stage: 'AS', paper: 1, title: 'Paper 1', topicLabel: 'Pure Mathematics 1', durationMin: 110, marks: 75, topics: ['Quadratics', 'Functions', 'Trigonometry', 'Differentiation', 'Integration'], ...files('567744-june-2024-question-paper-11.pdf', '567738-june-2024-mark-scheme-paper-11.pdf', AL_ER) },
  { id: '9709-s24-21', ...al, ...jun24, stage: 'AS', paper: 2, title: 'Paper 2', topicLabel: 'Pure Mathematics 2', durationMin: 75, marks: 50, topics: ['Logarithmic and exponential functions', 'Trigonometry', 'Numerical solution of equations'], ...files('567745-june-2024-question-paper-21.pdf', '567739-june-2024-mark-scheme-paper-21.pdf', AL_ER) },
  { id: '9709-s24-31', ...al, ...jun24, stage: 'A2', paper: 3, title: 'Paper 3', topicLabel: 'Pure Mathematics 3', durationMin: 110, marks: 75, topics: ['Complex numbers', 'Vectors', 'Differential equations', 'Integration'], ...files('567746-june-2024-question-paper-31.pdf', '567740-june-2024-mark-scheme-paper-31.pdf', AL_ER) },
  { id: '9709-s24-41', ...al, ...jun24, stage: 'A2', paper: 4, title: 'Paper 4', topicLabel: 'Mechanics', durationMin: 75, marks: 50, topics: ['Forces and equilibrium', 'Kinematics', 'Energy, work and power'], ...files('673793-june-2024-question-paper-41.pdf', '673787-june-2024-mark-scheme-paper-41.pdf', AL_ER) },
  { id: '9709-s24-51', ...al, ...jun24, stage: 'AS', paper: 5, title: 'Paper 5', topicLabel: 'Probability & Statistics 1', durationMin: 75, marks: 50, topics: ['Permutations and combinations', 'Probability', 'The normal distribution'], ...files('673795-june-2024-question-paper-51.pdf', '673789-june-2024-mark-scheme-paper-51.pdf', AL_ER) },
  { id: '9709-s24-61', ...al, ...jun24, stage: 'A2', paper: 6, title: 'Paper 6', topicLabel: 'Probability & Statistics 2', durationMin: 75, marks: 50, topics: ['The Poisson distribution', 'Sampling and estimation', 'Hypothesis tests'], ...files('673797-june-2024-question-paper-61.pdf', '673791-june-2024-mark-scheme-paper-61.pdf', AL_ER) },
];
