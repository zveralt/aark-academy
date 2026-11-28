export const qualificationIds = ['o-level-4024', 'igcse-0580', 'a-level-9709'] as const;

export type QualificationId = (typeof qualificationIds)[number];

export type TutorTopic = {
  id: string;
  name: string;
  summary: string;
};

export type TutorQualification = {
  id: QualificationId;
  name: string;
  shortName: string;
  syllabusCode: string;
  collection: string;
  distinction: string;
  /** Semantic syllabus boundary for tutors. Not a keyword filter. */
  syllabusBoundary: string;
  chatEnv: string;
  voiceEnv: string;
  knowledgeBaseEnv: string;
  topics: TutorTopic[];
};

export const qualifications: TutorQualification[] = [
  {
    id: 'o-level-4024',
    name: 'Cambridge O Level Mathematics',
    shortName: 'O Level Mathematics',
    syllabusCode: '4024',
    collection: 'O_LEVEL_4024',
    distinction: 'Syllabus 4024 is kept separate from Cambridge IGCSE Mathematics 0580 and from AS & A Level 9709.',
    syllabusBoundary:
      'Stay inside Cambridge O Level Mathematics 4024. Teach number, algebra (expressions, equations, formulae, simultaneous equations), geometry, mensuration, right-angled trigonometry, statistics, probability, and graphs at O Level depth. A mathematics question from another 4024 topic is allowed. Do not teach calculus: do not differentiate or integrate, and do not introduce derivatives, integrals, limits, or rates of change as calculus. Do not teach AS & A Level 9709 material (advanced functions theory, radian-first trigonometry as the main method, binomial theorem beyond O Level, vectors as in 9709, mechanics, or complex numbers). Do not teach IGCSE 0580 as a different course. If the request is outside 4024, refuse politely that it is outside this syllabus, say briefly why, invite a 4024 question (preferably in the selected topic), and do not give the out-of-syllabus working.',
    chatEnv: 'RETELL_CHAT_AGENT_ID_O_LEVEL_4024',
    voiceEnv: 'RETELL_VOICE_AGENT_ID_O_LEVEL_4024',
    knowledgeBaseEnv: 'RETELL_KB_O_LEVEL_4024',
    topics: [
      { id: 'number', name: 'Number', summary: 'Integers, fractions, decimals, percentages, ratio, and standard form.' },
      { id: 'algebra', name: 'Algebra', summary: 'Expressions, equations, formulae, and simultaneous equations.' },
      { id: 'geometry', name: 'Geometry', summary: 'Angles, polygons, congruence, and similarity.' },
      { id: 'mensuration', name: 'Mensuration', summary: 'Perimeter, area, and volume of common plane and solid shapes.' },
      { id: 'trigonometry', name: 'Trigonometry', summary: 'Right-angled trigonometry and simple angle calculations.' },
      { id: 'statistics', name: 'Statistics', summary: 'Averages, range, and reading straightforward statistical diagrams.' },
      { id: 'probability', name: 'Probability', summary: 'Single events and simple combined events.' },
      { id: 'graphs', name: 'Graphs', summary: 'Plotting and reading linear graphs, and recognising simple curves.' },
    ],
  },
  {
    id: 'igcse-0580',
    name: 'Cambridge IGCSE Mathematics',
    shortName: 'IGCSE Mathematics',
    syllabusCode: '0580',
    collection: 'IGCSE_0580',
    distinction: 'Syllabus 0580 is not combined with O Level 4024 or with AS & A Level 9709.',
    syllabusBoundary:
      'Stay inside Cambridge IGCSE Mathematics 0580. Teach number (including bounds), algebra and graphs, coordinate geometry, geometry, mensuration, trigonometry at IGCSE depth, probability, and statistics. A mathematics question from another 0580 topic is allowed. Do not teach calculus: do not differentiate or integrate. Do not teach AS & A Level 9709 material as though it belongs here. Do not treat the course as O Level 4024. If the request is outside 0580, refuse politely, say briefly why, invite an 0580 question, and do not give the out-of-syllabus working.',
    chatEnv: 'RETELL_CHAT_AGENT_ID_IGCSE_0580',
    voiceEnv: 'RETELL_VOICE_AGENT_ID_IGCSE_0580',
    knowledgeBaseEnv: 'RETELL_KB_IGCSE_0580',
    topics: [
      { id: 'number', name: 'Number', summary: 'Calculation, bounds, percentages, ratio, and standard form.' },
      { id: 'algebra-and-graphs', name: 'Algebra and graphs', summary: 'Algebraic manipulation, equations, quadratics, and related graphs.' },
      { id: 'coordinate-geometry', name: 'Coordinate geometry', summary: 'Distance, midpoint, and gradient in the coordinate plane.' },
      { id: 'geometry', name: 'Geometry', summary: 'Angle facts, circle theorems at an introductory level, and similarity.' },
      { id: 'mensuration', name: 'Mensuration', summary: 'Arc length, sector area, and volume of common solids.' },
      { id: 'trigonometry', name: 'Trigonometry', summary: 'Right-angled trigonometry, and sine and cosine rules at an introductory level.' },
      { id: 'probability', name: 'Probability', summary: 'Single and combined events, including simple tree diagrams.' },
      { id: 'statistics', name: 'Statistics', summary: 'Averages, cumulative frequency, and interpreting statistical graphs.' },
    ],
  },
  {
    id: 'a-level-9709',
    name: 'Cambridge International AS & A Level Mathematics',
    shortName: 'AS & A Level Mathematics',
    syllabusCode: '9709',
    collection: 'A_LEVEL_9709',
    distinction: 'AS and A Level are different stages of syllabus 9709. Neither stage is merged with O Level 4024 or IGCSE 0580.',
    syllabusBoundary:
      'Stay inside Cambridge International AS & A Level Mathematics 9709. Differentiation and integration of standard functions are in scope when asked. Also teach functions, quadratics, trigonometry (including radians where appropriate), exponentials and logarithms, sequences and series, vectors, introductory mechanics, and introductory probability and statistics at 9709 depth. A mathematics question from another 9709 topic is allowed. Distinguish AS from full A Level when it matters. Do not replace a 9709 method with an O Level or IGCSE shortcut. Do not teach university material beyond 9709 (for example multivariable calculus, linear algebra courses, or abstract analysis). If the request is outside 9709, refuse politely, say briefly why, invite a 9709 question, and do not give the out-of-syllabus working.',
    chatEnv: 'RETELL_CHAT_AGENT_ID_A_LEVEL_9709',
    voiceEnv: 'RETELL_VOICE_AGENT_ID_A_LEVEL_9709',
    knowledgeBaseEnv: 'RETELL_KB_A_LEVEL_9709',
    topics: [
      { id: 'functions', name: 'Functions', summary: 'Domain, range, composition, and inverse functions.' },
      { id: 'quadratics', name: 'Quadratics', summary: 'Completing the square, the discriminant, and quadratic graphs.' },
      { id: 'differentiation', name: 'Differentiation', summary: 'Rates of change, derivatives of standard functions, and stationary points.' },
      { id: 'integration', name: 'Integration', summary: 'Indefinite and definite integrals of standard functions.' },
      { id: 'trigonometry', name: 'Trigonometry', summary: 'Radian measure, identities, and solving trigonometric equations.' },
      { id: 'exponentials-and-logarithms', name: 'Exponentials and logarithms', summary: 'Laws of logarithms and the relationship between exponential and log functions.' },
      { id: 'sequences-and-series', name: 'Sequences and series', summary: 'Arithmetic and geometric sequences, and binomial expansion.' },
      { id: 'vectors', name: 'Vectors', summary: 'Vector notation, magnitude, and geometric relationships.' },
      { id: 'mechanics', name: 'Mechanics', summary: 'Kinematics, forces, and Newton’s laws at an introductory level.' },
      { id: 'probability-and-statistics', name: 'Probability and Statistics', summary: 'Representation of data, probability, and discrete random variables at an introductory level.' },
    ],
  },
];

export function getQualification(id: string) {
  return qualifications.find((item) => item.id === id);
}

export function getTopic(qualificationId: string, topicId: string) {
  return getQualification(qualificationId)?.topics.find((topic) => topic.id === topicId);
}
