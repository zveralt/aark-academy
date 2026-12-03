/**
 * Past Paper Hub data (/past-papers).
 *
 * HOW TO ADD PAPERS
 * 1. Preferred (one entry per paper): fill `qpUrl`, `msUrl`, `erUrl`, `downloadUrl` and the
 *    descriptive fields (`title`, `topicLabel`, `durationMin`, `marks`, `topics`).
 * 2. Legacy (one entry per file) still works: give `type: 'qp' | 'ms' | 'er'` and `url`.
 *    Entries with the same code + year + session + paper + variant are merged into one paper.
 * 3. `id` must be unique, e.g. `9709-s25-32` (s = May/Jun, w = Oct/Nov, m = Feb/Mar).
 * 4. Files are watermarked copies of Cambridge's published papers (see below); the decision to
 *    host copies rather than link was the site owner's. "#" (PLACEHOLDER_URL) or an empty value =
 *    "not linked yet" (button disabled).
 * 5. For AS & A Level set `stage` ('AS' | 'A2') so the hub can list AS and A2 separately.
 * 6. Keep this file small (< ~20 KB); move to JSON/Supabase when it grows.
 *
 * The papers below are June 2024 papers that Cambridge publishes on its syllabus pages
 * (cambridgeinternational.org → syllabus → Past papers). The site serves Aark-watermarked copies
 * from /papers/, made by `npx tsx scripts/watermark-papers.mjs` from CIE_SOURCE + file name; add a
 * paper here, then run the script. Cambridge's copyright lines stay on every page. Durations and
 * marks are read from each cover page.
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
  /** Source booklet that goes with the question paper (e.g. Pakistan Studies). */
  insertUrl?: string;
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

/** Where scripts/watermark-papers.mjs downloads each original from. */
export const CIE_SOURCE = 'https://www.cambridgeinternational.org/Images/';
/** Watermarked copies served by this site (public/papers/<Cambridge file name>). */
const HOSTED = '/papers/';
/** Question paper + mark scheme + examiner report (+ insert) for one paper, by Cambridge file name. */
const files = (qp: string, ms: string, er: string, insert?: string) => ({
  qpUrl: HOSTED + qp,
  msUrl: HOSTED + ms,
  erUrl: HOSTED + er,
  ...(insert ? { insertUrl: HOSTED + insert } : {}),
  downloadUrl: HOSTED + qp,
});
const OL_ER = '526135-june-2024-examiner-report.pdf';
const IG_ER = '569918-june-2024-examiner-report.pdf';
const AL_ER = '567737-june-2024-examiner-report.pdf';

const om = { level: 'O Level', subject: 'Mathematics', code: '4024' } as const;
const ig = { level: 'IGCSE', subject: 'Mathematics', code: '0580' } as const;
const al = { level: 'AS & A Level', subject: 'Mathematics', code: '9709' } as const;

export type PaperSubjectTheme = 'maths' | 'physics' | 'chemistry' | 'biology' | 'language' | 'commerce' | 'computing' | 'islamiyat' | 'history';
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
  { id: 'islamiyat', name: 'Islamiyat', theme: 'islamiyat', status: 'ready' },
  { id: 'pakistan-studies', name: 'Pakistan Studies', theme: 'history', status: 'ready' },
  { id: 'urdu', name: 'Urdu', theme: 'language', status: 'ready' },
  { id: 'english', name: 'English', theme: 'language', status: 'todo' },
  { id: 'physics', name: 'Physics', theme: 'physics', status: 'todo' },
  { id: 'chemistry', name: 'Chemistry', theme: 'chemistry', status: 'todo' },
  { id: 'biology', name: 'Biology', theme: 'biology', status: 'todo' },
  { id: 'accounting', name: 'Accounting', theme: 'commerce', status: 'todo' },
  { id: 'business-studies', name: 'Business Studies', theme: 'commerce', status: 'todo' },
  { id: 'computer-science', name: 'Computer Science', theme: 'computing', status: 'todo' },
  { id: 'economics', name: 'Economics', theme: 'commerce', status: 'todo' },
];

const jun24 = { year: 2024, session: 'May/Jun', variant: 1 } as const;
const v0 = { variant: 0 } as const; // single-variant components: file code 2059/01, not 2059/11

const oIsl = { level: 'O Level', subject: 'Islamiyat', code: '2058' } as const;
const igIsl = { level: 'IGCSE', subject: 'Islamiyat', code: '0493' } as const;
const oPak = { level: 'O Level', subject: 'Pakistan Studies', code: '2059' } as const;
const igPak = { level: 'IGCSE', subject: 'Pakistan Studies', code: '0448' } as const;
const oUrdu = { level: 'O Level', subject: 'Urdu', code: '3248' } as const;
const igUrdu = { level: 'IGCSE', subject: 'Urdu', code: '0539' } as const;
const alUrdu = { level: 'AS & A Level', subject: 'Urdu', code: '9686' } as const;
const OISL_ER = '425976-june-2024-examiner-report.pdf';
const IGISL_ER = '569772-june-2024-examiner-report.pdf';
const OPAK_ER = '647828-june-2024-examiner-report.pdf';
const IGPAK_ER = '646310-june-2024-examiner-report.pdf';
const OURDU_ER = '570736-june-2024-examiner-report.pdf';
const IGURDU_ER = '671459-june-2024-examiner-report.pdf';
const ALURDU_ER = '568415-june-2024-examiner-report.pdf';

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

  // Islamiyat — O Level 2058, IGCSE 0493 — June 2024
  { id: '2058-s24-11', ...oIsl, ...jun24, paper: 1, title: 'Paper 1', topicLabel: 'Qur\u2019an and early history', durationMin: 90, marks: 50, topics: ['Themes of the Qur\u2019an', 'Life of the Prophet', 'First Islamic community'], ...files('604495-june-2024-question-paper-11.pdf', '604490-june-2024-mark-scheme-paper-11.pdf', OISL_ER) },
  { id: '2058-s24-21', ...oIsl, ...jun24, paper: 2, title: 'Paper 2', topicLabel: 'Hadith, beliefs and practices', durationMin: 90, marks: 50, topics: ['Hadith', 'Articles of faith', 'Pillars of Islam'], ...files('604496-june-2024-question-paper-21.pdf', '604494-june-2024-mark-scheme-paper-21.pdf', OISL_ER) },
  { id: '0493-s24-11', ...igIsl, ...jun24, paper: 1, title: 'Paper 1', topicLabel: 'Qur\u2019an and early history', durationMin: 90, marks: 50, topics: ['Themes of the Qur\u2019an', 'Life of the Prophet', 'First Islamic community'], ...files('569775-june-2024-question-paper-11.pdf', '569773-june-2024-mark-scheme-paper-11.pdf', IGISL_ER) },
  { id: '0493-s24-21', ...igIsl, ...jun24, paper: 2, title: 'Paper 2', topicLabel: 'Hadith, beliefs and practices', durationMin: 90, marks: 50, topics: ['Hadith', 'Articles of faith', 'Pillars of Islam'], ...files('569776-june-2024-question-paper-21.pdf', '569774-june-2024-mark-scheme-paper-21.pdf', IGISL_ER) },

  // Pakistan Studies — O Level 2059, IGCSE 0448 — June 2024 (each paper has a source insert)
  { id: '2059-s24-01', ...oPak, ...jun24, ...v0, paper: 1, title: 'Paper 1', topicLabel: 'History and Culture of Pakistan', durationMin: 90, marks: 75, topics: ['Mughal decline', 'Pakistan Movement', 'Pakistan since 1947'], ...files('647816-june-2024-question-paper-01.pdf', '647811-june-2024-mark-scheme-paper-01.pdf', OPAK_ER, '647814-june-2024-insert-paper-01.pdf') },
  { id: '2059-s24-02', ...oPak, ...jun24, ...v0, paper: 2, title: 'Paper 2', topicLabel: 'Environment of Pakistan', durationMin: 90, marks: 75, topics: ['Land and climate', 'Water and agriculture', 'Industry and population'], ...files('647826-june-2024-question-paper-02.pdf', '647822-june-2024-mark-scheme-paper-02.pdf', OPAK_ER, '647824-june-2024-insert-paper-02.pdf') },
  { id: '0448-s24-01', ...igPak, ...jun24, ...v0, paper: 1, title: 'Paper 1', topicLabel: 'History and Culture of Pakistan', durationMin: 90, marks: 75, topics: ['Mughal decline', 'Pakistan Movement', 'Pakistan since 1947'], ...files('646312-june-2024-question-paper-01.pdf', '646314-june-2024-paper-01-mark-scheme.pdf', IGPAK_ER, '646316-june-2024-paper-01-insert.pdf') },
  { id: '0448-s24-02', ...igPak, ...jun24, ...v0, paper: 2, title: 'Paper 2', topicLabel: 'Environment of Pakistan', durationMin: 90, marks: 75, topics: ['Land and climate', 'Water and agriculture', 'Industry and population'], ...files('646322-june-2024-question-paper-02.pdf', '646320-june-2024-paper-02-mark-scheme.pdf', IGPAK_ER, '646318-june-2024-paper-02-insert.pdf') },

  // Urdu — O Level 3248 (second language), IGCSE 0539, AS & A Level 9686 (Pakistan only) — June 2024
  { id: '3248-s24-01', ...oUrdu, ...jun24, ...v0, paper: 1, title: 'Paper 1', topicLabel: 'Reading and Writing', durationMin: 105, marks: 50, topics: ['Comprehension', 'Directed writing'], ...files('570738-june-2024-question-paper-01.pdf', '570737-june-2024-mark-scheme-paper-01.pdf', OURDU_ER) },
  { id: '3248-s24-02', ...oUrdu, ...jun24, ...v0, paper: 2, title: 'Paper 2', topicLabel: 'Grammar, Writing and Translation', durationMin: 90, marks: 50, topics: ['Grammar', 'Composition', 'Translation'], ...files('646971-june-2024-question-paper-02.pdf', '646970-june-2024-mark-scheme-paper-02.pdf', OURDU_ER) },
  { id: '0539-s24-01', ...igUrdu, ...jun24, ...v0, paper: 1, title: 'Paper 1', topicLabel: 'Reading and Writing', durationMin: 120, marks: 60, topics: ['Comprehension', 'Directed writing'], ...files('570241-june-2024-question-paper-01.pdf', '570240-june-2024-mark-scheme-paper-01.pdf', IGURDU_ER) },
  { id: '9686-s24-02', ...alUrdu, ...jun24, ...v0, stage: 'AS', paper: 2, title: 'Paper 2', topicLabel: 'Reading and Writing', durationMin: 105, marks: 70, topics: ['Comprehension', 'Summary writing'], ...files('568418-june-2024-question-paper-02.pdf', '568417-june-2024-mark-scheme-paper-02.pdf', ALURDU_ER, '568416-june-2024-insert-paper-02.pdf') },
  { id: '9686-s24-03', ...alUrdu, ...jun24, ...v0, stage: 'AS', paper: 3, title: 'Paper 3', topicLabel: 'Essay', durationMin: 90, marks: 40, topics: ['Essay writing'], ...files('644262-june-2024-question-paper-03.pdf', '644258-june-2024-mark-scheme-paper-03.pdf', ALURDU_ER) },
  { id: '9686-s24-04', ...alUrdu, ...jun24, ...v0, stage: 'A2', paper: 4, title: 'Paper 4', topicLabel: 'Texts', durationMin: 150, marks: 75, topics: ['Set texts', 'Literary analysis'], ...files('644263-june-2024-question-paper-04.pdf', '644259-june-2024-mark-scheme-paper-04.pdf', ALURDU_ER) },
];
