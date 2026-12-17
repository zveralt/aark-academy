/**
 * "Find your pathway" quiz — options, rules and the pure recommendation function.
 * Edit RULES to change recommendations: the first rule whose `when` returns true wins.
 */

export type LevelAnswer = 'pre' | 'o2' | 'o3' | 'a-level';
export type SessionAnswer = 'mj2027' | 'on2027' | 'other';
export type GoalAnswer = 'improve' | 'retake' | 'fresh';
export type PathwayId = 'o-level' | 'o2' | 'o3' | 'as-a-level' | 'subject-specific';

export type QuizAnswers = {
  level: LevelAnswer;
  session: SessionAnswer;
  subjects: string[];
  goal: GoalAnswer;
};

export const LEVEL_OPTIONS: { value: LevelAnswer; label: string }[] = [
  { value: 'pre', label: 'Class 8 or below' },
  { value: 'o2', label: 'Class 10 · O2 (O Level / IGCSE / GCSE)' },
  { value: 'o3', label: 'Class 11 · O3 (O Level / IGCSE / GCSE)' },
  { value: 'a-level', label: 'Currently in AS & A Level' },
];

export const SESSION_OPTIONS: { value: SessionAnswer; label: string }[] = [
  { value: 'mj2027', label: 'May/Jun 2027' },
  { value: 'on2027', label: 'Oct/Nov 2027' },
  { value: 'other', label: 'Another session / not sure yet' },
];

export const SUBJECT_OPTIONS = [
  'Mathematics',
  'Additional Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Computer Science',
  'Economics',
  'Accounting',
  'Business Studies',
  'English',
  'Urdu',
  'Islamiyat',
  'Pakistan Studies',
  'Sociology',
];

export const GOAL_OPTIONS: { value: GoalAnswer; label: string }[] = [
  { value: 'improve', label: 'Improve my grades' },
  { value: 'retake', label: 'Retake an exam' },
  { value: 'fresh', label: 'Start fresh' },
];

export const PATHWAYS: Record<PathwayId, { title: string }> = {
  'o-level': { title: 'O Level' },
  o2: { title: 'O Level · O2' },
  o3: { title: 'O Level · O3' },
  'as-a-level': { title: 'AS & A Level (AS / A2)' },
  'subject-specific': { title: 'Subject-specific programme' },
};

/** Catalogue level behind each answer: pre-selects the level on /courses and on the enquiry form. */
const COURSE_LEVEL: Record<LevelAnswer, 'o-level' | 'a-level'> = {
  pre: 'o-level',
  o2: 'o-level',
  o3: 'o-level',
  'a-level': 'a-level',
};
/** How each level reads inside a sentence. */
const LEVEL_NAME: Record<LevelAnswer, string> = { pre: 'O Level', o2: 'O2', o3: 'O3', 'a-level': 'AS / A2' };

/** The course list for the student's level. */
export const coursesHref = (answers: QuizAnswers) => `/courses?level=${COURSE_LEVEL[answers.level]}`;

type Rule = { when: (a: QuizAnswers) => boolean; pathway: PathwayId; reason: (a: QuizAnswers) => string };

const list = (subjects: string[]) =>
  subjects.length <= 1 ? subjects.join('') : `${subjects.slice(0, -1).join(', ')} and ${subjects[subjects.length - 1]}`;

export const RULES: Rule[] = [
  {
    when: (a) => (a.goal === 'retake' || a.goal === 'improve') && a.subjects.length > 0 && a.subjects.length <= 2,
    pathway: 'subject-specific',
    reason: (a) => `You want to ${a.goal === 'retake' ? 'retake' : 'raise your grade in'} ${list(a.subjects)}, so focused ${LEVEL_NAME[a.level]} tuition in just ${a.subjects.length === 1 ? 'that subject' : 'those subjects'} fits best.`,
  },
  {
    when: (a) => a.level === 'a-level',
    pathway: 'as-a-level',
    reason: () => 'You are already in AS & A Level, so this pathway covers your AS and A2 subjects.',
  },
  {
    when: (a) => a.level === 'o2',
    pathway: 'o2',
    reason: () => 'You are in Class 10, so O2 is your level. O Level classes also prepare students for IGCSE.',
  },
  {
    when: (a) => a.level === 'o3',
    pathway: 'o3',
    reason: () => 'You are in Class 11, so O3 is your level. O Level classes also prepare students for IGCSE.',
  },
  {
    when: () => true,
    pathway: 'o-level',
    reason: () => 'O Level gives you a structured Cambridge foundation before your exam years.',
  },
];

export function recommendPathway(answers: QuizAnswers): { pathway: PathwayId; reason: string } {
  const rule = RULES.find((r) => r.when(answers)) ?? RULES[RULES.length - 1];
  return { pathway: rule.pathway, reason: rule.reason(answers) };
}

/** "Apply now" from the quiz: the /contact lead form, with the answers written into the message. */
export function registerHref(answers: QuizAnswers, pathway: PathwayId) {
  const q = new URLSearchParams({ topic: 'programs', pathway, level: COURSE_LEVEL[answers.level], class: answers.level, session: answers.session });
  if (answers.subjects.length) q.set('subjects', answers.subjects.join(','));
  if (answers.goal) q.set('goal', answers.goal);
  return `/contact?${q.toString()}#inquiry`;
}

const labelOf = <T extends string>(opts: { value: T; label: string }[], v: string | null) =>
  opts.find((o) => o.value === v)?.label;

/** Turns quiz params back into a readable note for the enquiry form ('' if absent). */
export function summaryFromParams(params: URLSearchParams) {
  const pathway = params.get('pathway') as PathwayId | null;
  if (!pathway || !PATHWAYS[pathway]) return '';
  const lines = [
    `Pathway finder suggestion: ${PATHWAYS[pathway].title}`,
    labelOf(LEVEL_OPTIONS, params.get('class')) && `Current level: ${labelOf(LEVEL_OPTIONS, params.get('class'))}`,
    labelOf(SESSION_OPTIONS, params.get('session')) && `Target session: ${labelOf(SESSION_OPTIONS, params.get('session'))}`,
    params.get('subjects') && `Subjects: ${params.get('subjects')!.split(',').join(', ')}`,
    labelOf(GOAL_OPTIONS, params.get('goal')) && `Goal: ${labelOf(GOAL_OPTIONS, params.get('goal'))}`,
  ];
  return lines.filter(Boolean).join('\n');
}
