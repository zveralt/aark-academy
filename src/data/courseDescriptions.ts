export type CoursePresentation = {
  /** Stable key used for updates — syllabus code when known, otherwise qualification id. */
  key: string;
  cardSummary: string;
  detailOverview: string;
  detailBody: string[];
};

/** Site copy for mathematics pathways, matched by syllabus code (see data/courses). */
export const coursePresentations: Record<string, CoursePresentation> = {
  '4024': {
    key: '4024',
    cardSummary:
      'Build secure foundations in number, algebra, geometry and statistics for Cambridge O Level Mathematics (4024), with clear progression toward examination readiness.',
    detailOverview:
      'Cambridge O Level Mathematics (4024) is a structured secondary pathway that strengthens mathematical fluency and problem-solving for learners preparing for the Cambridge International O Level examination.',
    detailBody: [
      'Students work through the core domains of the syllabus — number and arithmetic, algebra, geometry and mensuration, and statistics and probability — with an emphasis on accurate methods and clear reasoning.',
      'The programme is designed for students and families who want a credible academic route: conceptual understanding first, then practised application, so learners can approach examination-style questions with confidence rather than memorisation alone.',
      'Class times and materials are shared in your Aark Portal once you join. Descriptions here explain the qualification pathway; they do not replace the official Cambridge syllabus.',
    ],
  },
  '0580': {
    key: '0580',
    cardSummary:
      'Develop versatile mathematical skills for Cambridge IGCSE Mathematics (0580), spanning fluency, reasoning and problem-solving across the international secondary curriculum.',
    detailOverview:
      'Cambridge IGCSE Mathematics (0580) prepares students for a globally recognised secondary qualification, balancing procedural skill with mathematical communication and applied problem-solving.',
    detailBody: [
      'The course covers the breadth expected of IGCSE Mathematics — number systems, algebra and graphs, geometry and measures, and statistics and probability — with attention to both Core and Extended pathways where batches are offered.',
      'Learners practise interpreting questions carefully, selecting appropriate methods, and presenting solutions clearly — habits that matter in timed examination conditions as much as in classroom work.',
      'This overview describes the qualification; class times appear in your Aark Portal once you join.',
    ],
  },
  '9709': {
    key: '9709',
    cardSummary:
      'Advance into pure mathematics and applied units for Cambridge International AS & A Level Mathematics (9709), supporting university-oriented study with rigorous secondary foundations.',
    detailOverview:
      'Cambridge International AS & A Level Mathematics (9709) is an advanced secondary pathway that deepens pure mathematics and introduces applied strands such as mechanics or probability & statistics, according to the units offered in each cohort.',
    detailBody: [
      'Students typically progress from AS content into fuller A Level study, consolidating algebra, functions, calculus and coordinate geometry before extending into the applied papers associated with their chosen route.',
      'The learning experience prioritises careful reasoning, structured written solutions and the ability to connect techniques across topics — preparation that serves both examination assessment and later STEM or quantitative study.',
      'Available units and class times are confirmed when you join and appear in your Aark Portal; this page explains the qualification rather than inventing a fixed timetable.',
    ],
  },
  '4037': {
    key: '4037',
    cardSummary:
      'Extend algebraic and geometric technique through Cambridge O Level Additional Mathematics (4037), for students ready to go beyond the core O Level Mathematics syllabus.',
    detailOverview:
      'Cambridge O Level Additional Mathematics (4037) is designed for learners who already have a strong grasp of core secondary mathematics and are ready for more advanced algebra, trigonometry and calculus-related ideas at O Level.',
    detailBody: [
      'The syllabus typically deepens algebraic manipulation, functions, trigonometry and coordinate geometry, and introduces further techniques that bridge toward advanced secondary study.',
      'It suits students who want greater stretch alongside — or after — O Level Mathematics (4024), without claiming outcomes beyond what careful study of the published syllabus can support.',
      'Class times for this course appear in your Aark Portal once you join.',
    ],
  },
};

export const PRICE_TO_BE_LISTED = 'To Be Listed';

/** Site copy for a course, matched by syllabus code. Null when none has been written. */
export function resolveCoursePresentation(course: { syllabusCode: string | null }): CoursePresentation | null {
  return (course.syllabusCode && coursePresentations[course.syllabusCode]) || null;
}

export function courseCardDescription(course: { syllabusCode: string | null }) {
  return resolveCoursePresentation(course)?.cardSummary ?? '';
}
