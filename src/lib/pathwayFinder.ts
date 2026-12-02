/**
 * "Find your pathway" quiz — options, rules and the pure recommendation function.
 * Edit RULES to change recommendations: the first rule whose `when` returns true wins.
 */

export type LevelAnswer = 'pre' | 'o-level' | 'igcse' | 'post-o' | 'a-level';
export type SessionAnswer = 'mj2027' | 'on2027' | 'other';
export type GoalAnswer = 'improve' | 'retake' | 'fresh';
export type PathwayId = 'o-level' | 'igcse' | 'as-a-level' | 'subject-specific';

export type QuizAnswers = {
  level: LevelAnswer;
  session: SessionAnswer;
  subjects: string[];
  goal: GoalAnswer;
};

export const LEVEL_OPTIONS: { value: LevelAnswer; label: string }[] = [
  { value: 'pre', label: 'Class 8 or below' },
  { value: 'o-level', label: 'Class 9–10 · O Level track' },
  { value: 'igcse', label: 'Grade 9–10 · IGCSE track' },
  { value: 'post-o', label: 'Finished O Level / IGCSE' },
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

export const PATHWAYS: Record<PathwayId, { title: string; href: string }> = {
  'o-level': { title: 'O Level', href: '/courses?level=o-level' },
  igcse: { title: 'IGCSE', href: '/courses?level=igcse' },
  'as-a-level': { title: 'AS & A Level', href: '/courses?level=a-level' },
  'subject-specific': { title: 'Subject-specific programme', href: '/courses' },
};

type Rule = { when: (a: QuizAnswers) => boolean; pathway: PathwayId; reason: (a: QuizAnswers) => string };

const list = (subjects: string[]) =>
  subjects.length <= 1 ? subjects.join('') : `${subjects.slice(0, -1).join(', ')} and ${subjects[subjects.length - 1]}`;

export const RULES: Rule[] = [
  {
    when: (a) => (a.goal === 'retake' || a.goal === 'improve') && a.subjects.length > 0 && a.subjects.length <= 2,
    pathway: 'subject-specific',
    reason: (a) => `You want to ${a.goal === 'retake' ? 'retake' : 'raise your grade in'} ${list(a.subjects)}, so focused tuition in just ${a.subjects.length === 1 ? 'that subject' : 'those subjects'} fits best.`,
  },
  {
    when: (a) => a.level === 'post-o' || a.level === 'a-level',
    pathway: 'as-a-level',
    reason: () => 'You have finished O Level / IGCSE or are already at that stage, so AS & A Level is your next step.',
  },
  {
    when: (a) => a.level === 'igcse',
    pathway: 'igcse',
    reason: () => 'You are on the IGCSE track, so the IGCSE pathway keeps you on the same syllabus.',
  },
  {
    when: () => true,
    pathway: 'o-level',
    reason: (a) =>
      a.level === 'pre'
        ? 'O Level gives you a structured Cambridge foundation before your exam years.'
        : 'You are on the O Level track, so the O Level pathway matches your syllabus.',
  },
];

export function recommendPathway(answers: QuizAnswers): { pathway: PathwayId; reason: string } {
  const rule = RULES.find((r) => r.when(answers)) ?? RULES[RULES.length - 1];
  return { pathway: rule.pathway, reason: rule.reason(answers) };
}

/** Query params for the Apply link, e.g. /contact?topic=admissions&pathway=igcse&... */
export function answersToParams(answers: QuizAnswers, pathway: PathwayId) {
  return new URLSearchParams({
    topic: 'admissions',
    pathway,
    level: answers.level,
    session: answers.session,
    subjects: answers.subjects.join(','),
    goal: answers.goal,
  });
}

/** Link to the homepage registration form, pre-filled from the quiz (level, subjects, session). */
export function registerHref(answers: QuizAnswers, pathway: PathwayId) {
  const fromAnswer = { pre: 'o-level', 'o-level': 'o-level', igcse: 'igcse', 'post-o': 'as', 'a-level': 'as' } as const;
  const level =
    pathway === 'o-level' || pathway === 'igcse' ? pathway : pathway === 'as-a-level' ? 'as' : fromAnswer[answers.level];
  const q = new URLSearchParams({ level, subjects: answers.subjects.join(','), session: answers.session });
  return `/?${q.toString()}#register`;
}

const labelOf = <T extends string>(opts: { value: T; label: string }[], v: string | null) =>
  opts.find((o) => o.value === v)?.label;

/** Turns quiz params back into a readable note for the enquiry form ('' if absent). */
export function summaryFromParams(params: URLSearchParams) {
  const pathway = params.get('pathway') as PathwayId | null;
  if (!pathway || !PATHWAYS[pathway]) return '';
  const lines = [
    `Pathway finder suggestion: ${PATHWAYS[pathway].title}`,
    labelOf(LEVEL_OPTIONS, params.get('level')) && `Current level: ${labelOf(LEVEL_OPTIONS, params.get('level'))}`,
    labelOf(SESSION_OPTIONS, params.get('session')) && `Target session: ${labelOf(SESSION_OPTIONS, params.get('session'))}`,
    params.get('subjects') && `Subjects: ${params.get('subjects')!.split(',').join(', ')}`,
    labelOf(GOAL_OPTIONS, params.get('goal')) && `Goal: ${labelOf(GOAL_OPTIONS, params.get('goal'))}`,
  ];
  return lines.filter(Boolean).join('\n');
}
