import { DEMO_CONTENT, demoTeacherFacts } from './demoContent';
/**
 * Optional rich profile fields for the faculty detail panel.
 * Only include verified experience / syllabus focus — never invent org titles.
 */
export type FacultyProfileDetails = {
  years?: number;
  /** Syllabus / paper focus label (e.g. "4024 / 9709"). */
  focus?: string;
  credentials?: string[];
  bio?: string;
  levels?: string[];
  /** Where and how long they have taught, e.g. "18 years · Karachi Grammar School, Nixor College". Verified only. */
  background?: string;
  /** Verified results, e.g. "42 A* · May/June 2026". */
  results?: string;
  /** True while `background` / `results` are owner-to-fill placeholders. */
  placeholder?: boolean;
};

/** Profiles keyed by faculty member id. */
export const facultyProfiles: Record<string, FacultyProfileDetails> = {
  'khurram-hussain': {
    // TODO(owner): replace with the real background and results, then drop `placeholder`.
    background: '[Years teaching · schools/colleges taught at]',
    results: '[A* count · session]',
    placeholder: true,
    years: 18,
    focus: '2058',
    levels: ['O-Level'],
    credentials: ['Islamiyat Lead', 'Written Practice Mentor', 'Exam Technique Coach'],
    bio: 'Islamiyat specialist focused on rigorous written practice and exam-ready discipline for Cambridge cohorts.',
  },
  'zain-merchant': {
    // TODO(owner): replace with the real background and results, then drop `placeholder`.
    background: '[Years teaching · schools/colleges taught at]',
    results: '[A* count · session]',
    placeholder: true,
    years: 10,
    focus: '2210',
    levels: ['O-Level'],
    credentials: ['Computer Science Lead', 'Practical Paper Specialist', 'Algorithm Coach'],
    bio: 'Builds algorithm intuition, practical fluency, and examiner-aligned problem solving from day one.',
  },
  'adeel-paperwala': {
    // TODO(owner): replace with the real background and results, then drop `placeholder`.
    background: '[Years teaching · schools/colleges taught at]',
    results: '[A* count · session]',
    placeholder: true,
    years: 12,
    focus: '7707 / 9706',
    levels: ['O-Level', 'A-Level'],
    credentials: ['Accounts Lead', 'Past-Paper Architect', 'Commerce Faculty'],
    bio: 'Drills double-entry mastery and examiner-style precision across O & A Level Accounting cohorts.',
  },
  'saeed-surti': {
    // TODO(owner): replace with the real background and results, then drop `placeholder`.
    background: '[Years teaching · schools/colleges taught at]',
    results: '[A* count · session]',
    placeholder: true,
    years: 11,
    focus: '7115 / 9609',
    levels: ['O-Level', 'A-Level'],
    credentials: ['Business Lead', 'Case-Study Specialist', 'Commerce Faculty'],
    bio: 'Turns business theory into exam-ready case frameworks with weekly written practice.',
  },
  'asif-farooq': {
    years: 10,
    focus: '2281 / 9708',
    levels: ['O-Level', 'A-Level'],
    credentials: ['Economics Lead', 'Data Response Coach', 'Essay Technique Mentor'],
    bio: 'Maps economic theory onto high-band essays and data-response technique for CAIE papers.',
  },
  'yousuf-panwala': {
    // TODO(owner): replace with the real background and results, then drop `placeholder`.
    background: '[Years teaching · schools/colleges taught at]',
    results: '[A* count · session]',
    placeholder: true,
    years: 12,
    focus: '4024 / 9709',
    levels: ['O-Level', 'A-Level'],
    credentials: ['Mathematics Lead', 'Problem-Set Clinic Host', 'Timed Practice Coach'],
    bio: 'Builds first-principles fluency in Pure and applied maths with clinic-style problem sets.',
  },
  'adeel-jatoi': {
    years: 9,
    focus: '4024 / 9709',
    levels: ['O-Level', 'A-Level'],
    credentials: ['Mathematics Faculty', 'Exam Technique Coach', 'Written Practice Lead'],
    bio: 'Structured weekly drills that turn mark-scheme fluency into confident paper performance.',
  },
  'ghazi-hassan': {
    years: 9,
    focus: '5070 / 9701',
    levels: ['O-Level', 'A-Level'],
    credentials: ['Chemistry Lead', 'Practical Technique Coach', 'Organic & Physical'],
    bio: 'Mechanism-based reasoning and examiner-grade precision for chemistry cohorts.',
  },
  'kashif-ismail': {
    years: 11,
    focus: '5070 / 9701',
    levels: ['O-Level', 'A-Level'],
    credentials: ['Chemistry Faculty', 'Concept-First Teaching', 'Paper Technique Coach'],
    bio: 'Breaks chemistry down to first principles, then rebuilds it into examiner-ready answers.',
  },
  'babar-hussain': {
    // TODO(owner): replace with the real background and results, then drop `placeholder`.
    background: '[Years teaching · schools/colleges taught at]',
    results: '[A* count · session]',
    placeholder: true,
    years: 12,
    focus: '5054 / 9702',
    levels: ['O-Level', 'A-Level'],
    credentials: ['Physics Lead', 'Numericals Clinic Host', 'Concept Visualiser'],
    bio: 'Makes physics intuitive with visual models, then drills numericals until they feel routine.',
  },
  'umer-soni': {
    years: 8,
    focus: '5090',
    levels: ['O-Level'],
    credentials: ['Biology Faculty', 'Diagram Technique Coach', 'Theory Paper Mentor'],
    bio: 'Structured biology notes and diagram-first recall for confident O-Level theory papers.',
  },
  'yahya-khan': {
    years: 12,
    focus: '9700',
    levels: ['A-Level'],
    credentials: ['Biology Lead', 'Medical Doctor', 'Application Question Coach'],
    bio: 'A practising doctor teaching A-Level Biology — real clinical context behind every syllabus point.',
  },
  'm-ali-khan': {
    years: 9,
    focus: '4024 / 9709',
    levels: ['O-Level', 'A-Level'],
    credentials: ['Mathematics Faculty', 'Pure Maths Coach', 'Timed Drill Lead'],
    bio: 'Pure-maths fluency built through timed drills and mark-scheme aligned working.',
  },
  'saad-pancha': {
    years: 8,
    focus: '4037',
    levels: ['O-Level'],
    credentials: ['Additional Maths Faculty', 'Problem-Solving Coach', 'Top-Band Mentor'],
    bio: 'Takes strong maths students further — additional mathematics with a problem-solving-first approach.',
  },
  'sami-khatri': {
    years: 8,
    focus: '2210 / 9618',
    levels: ['O-Level', 'A-Level'],
    credentials: ['Computer Science Faculty', 'Programming Coach', 'Practical Papers'],
    bio: 'Hands-on computing skills paired with CIE practical paper technique for O & A Level students.',
  },
  'zafar-ali-khan': {
    years: 13,
    focus: '2210 / 9618',
    levels: ['O-Level', 'A-Level'],
    credentials: ['Computer Science Faculty', 'Theory Paper Specialist', 'Pseudocode Coach'],
    bio: 'Pseudocode discipline and theory-paper precision across O & A Level computing cohorts.',
  },
  'ahmed-bawany': {
    years: 10,
    focus: '7707 / 9706',
    levels: ['O-Level', 'A-Level'],
    credentials: ['Accounts Faculty', 'Ledger Drill Coach', 'Commerce Faculty'],
    bio: 'Weekly ledger drills and structured past-paper cycles for O & A Level Accounting.',
  },
  'ali-hassan': {
    years: 8,
    focus: '7115 / 9609',
    levels: ['O-Level', 'A-Level'],
    credentials: ['Business Faculty', 'Evaluation Skill Coach', 'Case-Study Mentor'],
    bio: 'Builds the evaluation and application skills that separate top-band business answers.',
  },
  'usama-rasheed': {
    years: 8,
    focus: '2281 / 9708',
    levels: ['O-Level', 'A-Level'],
    credentials: ['Economics Faculty', 'Diagram Technique Coach', 'Essay Structure Mentor'],
    bio: 'Diagram-first economics with essay scaffolds that hold up under exam pressure.',
  },
  'samiullah-pathan': {
    years: 9,
    focus: '2251 / 9699',
    levels: ['O-Level', 'A-Level'],
    credentials: ['Sociology Faculty', 'Essay Technique Coach', 'Research Methods Mentor'],
    bio: 'Theory, research methods, and essay craft for O & A Level Sociology cohorts.',
  },
  'faizan-fazal': {
    years: 8,
    focus: '2059',
    levels: ['O-Level'],
    credentials: ['Pakistan Studies Faculty', 'Humanities Coach', 'Exam Technique Coach'],
    bio: 'Builds clear frameworks for history and geography papers with weekly written drills.',
  },
  'abid-ali-umang': {
    years: 14,
    focus: '3248 / 9686',
    levels: ['O-Level', 'A-Level'],
    credentials: ['Urdu Faculty', 'Language & Literature', 'CIE Paper Coach'],
    bio: 'Language fluency and examiner-aligned composition technique for O & A Level Urdu.',
  },
  'fahad-asif': {
    years: 10,
    focus: '3248 / 9686',
    levels: ['O-Level', 'A-Level'],
    credentials: ['Urdu Faculty', 'Translation Technique', 'Grammar Drill Coach'],
    bio: 'Translation precision and grammar drills that lift Urdu papers across both levels.',
  },
  'jalal-azam': {
    years: 10,
    focus: '1123',
    levels: ['O-Level'],
    credentials: ['English Faculty', 'Directed Writing Coach', 'Comprehension Mentor'],
    bio: 'Directed writing and comprehension technique built through weekly examiner-style practice.',
  },
  'anees-masood': {
    years: 9,
    focus: '1123 / 9093',
    levels: ['O-Level', 'A-Level'],
    credentials: ['English Faculty', 'Literature Mentor', 'Composition Coach'],
    bio: 'Literature insight and composition craft for O & A Level English cohorts.',
  },
};

export function resolveFacultyProfile(
  id: string,
  fallback?: { introduction?: string; teachingApproach?: string; levels?: string[] },
): FacultyProfileDetails {
  const base = facultyProfiles[id] || {};
  return {
    ...base,
    levels: base.levels || fallback?.levels,
    bio:
      base.bio ||
      fallback?.introduction ||
      fallback?.teachingApproach ||
      'Faculty profile details will be published soon.',
  };
}

// Demo builds (VITE_DEMO_CONTENT=true) show invented sample facts; see demoContent.ts.
if (DEMO_CONTENT) {
  for (const [id, facts] of Object.entries(demoTeacherFacts)) {
    if (facultyProfiles[id]) Object.assign(facultyProfiles[id], facts, { placeholder: false });
  }
}
