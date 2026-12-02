/**
 * Syllabus explorer data (homepage #programs).
 *
 * TODO: verify every topic list against the official Cambridge syllabus PDFs for the
 * exam years you teach (4024, 0580 and 9709 for 2025–2027) and set `syllabusUrl`.
 * Seeded from memory of the published topic outlines — treat as a draft until checked.
 *
 * Shape: levels[] -> subjects[] -> topics[]. A subject with `status: 'todo'` has no topic
 * list yet and shows a "coming soon" state, never placeholder topics.
 *
 * HONESTY RULE: only add topics / codes copied from the official syllabus. Do not guess.
 */

export type SyllabusTopic = {
  id: string;
  title: string;
  /** Optional short label, e.g. which paper or AS/A2 component. */
  badge?: string;
  /** Optional icon key (see TOPIC_ICONS in SyllabusExplorer). Falls back to a keyword map, then a generic book. */
  icon?: string;
  subtopics: string[];
};

/** Keys for the subject chip icon and the left-card illustration. */
export type SubjectTheme = 'maths' | 'physics' | 'chemistry' | 'biology' | 'language' | 'commerce' | 'computing';

export type SyllabusSubject = {
  /** URL-safe id, also used in ?syl-subject=. */
  id: string;
  name: string;
  /** Cambridge syllabus code, e.g. "4024". Only set when verified. */
  code?: string;
  icon: SubjectTheme;
  theme?: SubjectTheme;
  /** 'ready' = verified topic list below; 'todo' = topics not entered yet. */
  status: 'ready' | 'todo';
  /** Optional one-liner for the left card; a generic template is used when missing. */
  description?: string;
  /** TODO: official syllabus PDF link. Empty = show "link coming soon". */
  syllabusUrl?: string;
  /** Optional number of exam papers (stats row). Falls back to distinct topic badges. TODO: verify. */
  papers?: number;
  topics: SyllabusTopic[];
};

export type LevelSyllabus = {
  id: 'o-level' | 'igcse' | 'as-a-level';
  label: string;
  /** Slug of the matching programme in src/data/content.ts (keeps the old pathway card content). */
  programSlug: string;
  /** Level value the #register form understands. */
  registerLevel: 'o-level' | 'igcse' | 'as';
  subjects: SyllabusSubject[];
};

/** Topic areas shared by Cambridge O Level 4024 and IGCSE 0580 (2025–2027 outlines). */
const secondaryMaths = (prefix: string): SyllabusTopic[] => [
  {
    id: `${prefix}-number`,
    title: 'Number',
    subtopics: [
      'Types of number',
      'Sets',
      'Powers and roots',
      'Fractions, decimals and percentages',
      'Ordering',
      'The four operations',
      'Indices',
      'Standard form',
      'Estimation',
      'Limits of accuracy',
      'Ratio and proportion',
      'Rates',
      'Percentages',
      'Using a calculator',
      'Time',
      'Money',
      'Exponential growth and decay',
    ],
  },
  {
    id: `${prefix}-algebra`,
    title: 'Algebra and graphs',
    subtopics: [
      'Introduction to algebra',
      'Algebraic manipulation',
      'Algebraic fractions',
      'Further indices',
      'Equations',
      'Inequalities',
      'Sequences',
      'Proportion',
      'Graphs in practical situations',
      'Graphs of functions',
      'Sketching curves',
      'Functions',
    ],
  },
  {
    id: `${prefix}-coordinate`,
    title: 'Coordinate geometry',
    subtopics: [
      'Coordinates',
      'Drawing linear graphs',
      'Gradient of linear graphs',
      'Length and midpoint',
      'Equations of linear graphs',
      'Parallel lines',
      'Perpendicular lines',
    ],
  },
  {
    id: `${prefix}-geometry`,
    title: 'Geometry',
    subtopics: [
      'Geometrical terms',
      'Geometrical constructions',
      'Scale drawings',
      'Similarity',
      'Symmetry',
      'Angles',
      'Circle theorems',
    ],
  },
  {
    id: `${prefix}-mensuration`,
    title: 'Mensuration',
    subtopics: [
      'Units of measure',
      'Area and perimeter',
      'Circles, arcs and sectors',
      'Surface area and volume',
      'Compound shapes and parts of shapes',
    ],
  },
  {
    id: `${prefix}-trigonometry`,
    title: 'Trigonometry',
    subtopics: [
      'Pythagoras’ theorem',
      'Right-angled triangles',
      'Exact trigonometric values',
      'Trigonometric functions',
      'Non-right-angled triangles',
      'Pythagoras’ theorem and trigonometry in 3D',
    ],
  },
  {
    id: `${prefix}-vectors`,
    title: 'Transformations and vectors',
    subtopics: ['Transformations', 'Vectors in two dimensions', 'Magnitude of a vector', 'Vector geometry'],
  },
  {
    id: `${prefix}-probability`,
    title: 'Probability',
    subtopics: ['Introduction to probability', 'Relative and expected frequencies', 'Probability of combined events'],
  },
  {
    id: `${prefix}-statistics`,
    title: 'Statistics',
    subtopics: [
      'Classifying statistical data',
      'Interpreting statistical data',
      'Averages and range',
      'Statistical charts and diagrams',
      'Scatter diagrams',
      'Cumulative frequency diagrams',
      'Histograms',
    ],
  },
];

const todo = (id: string, name: string, theme: SubjectTheme): SyllabusSubject => ({ id, name, icon: theme, theme, status: 'todo', topics: [] });

/**
 * Non-maths subjects: names only until their topic lists are entered from the official syllabuses.
 * TODO: confirm which subjects Aark offers at each level (e.g. Business Studies is "Business" at
 * AS & A Level) and add verified codes and topics. Remove any subject not offered at a level.
 */
const otherSubjects = (): SyllabusSubject[] => [
  todo('english', 'English', 'language'),
  todo('urdu', 'Urdu', 'language'),
  todo('physics', 'Physics', 'physics'),
  todo('chemistry', 'Chemistry', 'chemistry'),
  todo('biology', 'Biology', 'biology'),
  todo('accounting', 'Accounting', 'commerce'),
  todo('business-studies', 'Business Studies', 'commerce'),
  todo('computer-science', 'Computer Science', 'computing'),
  todo('economics', 'Economics', 'commerce'),
];

const maths = (code: string, papers: number, topics: SyllabusTopic[]): SyllabusSubject => ({
  id: 'mathematics',
  name: 'Mathematics',
  code,
  icon: 'maths',
  theme: 'maths',
  status: 'ready',
  syllabusUrl: '',
  papers,
  topics,
});

export const syllabus: LevelSyllabus[] = [
  {
    id: 'o-level',
    label: 'O Level',
    programSlug: 'o-level',
    registerLevel: 'o-level',
    subjects: [maths('4024', 2, secondaryMaths('ol')), ...otherSubjects()],
  },
  {
    id: 'igcse',
    label: 'IGCSE',
    programSlug: 'igcse',
    registerLevel: 'igcse',
    // TODO: 0580 splits Core and Extended content — confirm which sub-topics are Extended only.
    subjects: [maths('0580', 4, secondaryMaths('ig')), ...otherSubjects()],
  },
  {
    id: 'as-a-level',
    label: 'AS & A Level',
    programSlug: 'gce',
    registerLevel: 'as',
    subjects: [
      maths('9709', 6, [
          {
            id: 'p1',
            title: 'Pure Mathematics 1',
            badge: 'AS · Paper 1',
            subtopics: ['Quadratics', 'Functions', 'Coordinate geometry', 'Circular measure', 'Trigonometry', 'Series', 'Differentiation', 'Integration'],
          },
          {
            id: 'p2',
            title: 'Pure Mathematics 2',
            badge: 'AS · Paper 2',
            subtopics: ['Algebra', 'Logarithmic and exponential functions', 'Trigonometry', 'Differentiation', 'Integration', 'Numerical solution of equations'],
          },
          {
            id: 'p3',
            title: 'Pure Mathematics 3',
            badge: 'A Level · Paper 3',
            subtopics: [
              'Algebra',
              'Logarithmic and exponential functions',
              'Trigonometry',
              'Differentiation',
              'Integration',
              'Numerical solution of equations',
              'Vectors',
              'Differential equations',
              'Complex numbers',
            ],
          },
          {
            id: 'p4',
            title: 'Mechanics',
            badge: 'Paper 4',
            subtopics: ['Forces and equilibrium', 'Kinematics of motion in a straight line', 'Momentum', 'Newton’s laws of motion', 'Energy, work and power'],
          },
          {
            id: 'p5',
            title: 'Probability & Statistics 1',
            badge: 'Paper 5',
            subtopics: ['Representation of data', 'Permutations and combinations', 'Probability', 'Discrete random variables', 'The normal distribution'],
          },
          {
            id: 'p6',
            title: 'Probability & Statistics 2',
            badge: 'A Level · Paper 6',
            subtopics: ['The Poisson distribution', 'Linear combinations of random variables', 'Continuous random variables', 'Sampling and estimation', 'Hypothesis tests'],
          },
      ]),
      ...otherSubjects(),
    ],
  },
];

/** Shown under the tabs for students who only need one subject (old "Subject-Specific" card). */
export const subjectSpecificSlug = 'subject-specific';
