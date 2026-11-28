import type { CatalogueCourse, QualificationLevelId } from '@/lib/lmsCourses';

export type CoursePresentation = {
  /** Stable key used for updates — syllabus code when known, otherwise qualification id. */
  key: string;
  cardSummary: string;
  detailOverview: string;
  detailBody: string[];
};

/**
 * Local presentation copy for mathematics pathways.
 * Learn360 remains the source of truth for availability; these texts are site-only.
 * Match by syllabus code first, then qualification id.
 */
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
      'Course delivery, batch schedules and materials follow what Aark publishes in Learn360. Descriptions here explain the qualification pathway; they do not replace the official Cambridge syllabus.',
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
      'When IGCSE batches are live in Learn360, students enrol into the published cohort for their session. This overview describes the qualification; batch-specific schedules appear only when Learn360 provides them.',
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
      'Available units, batches and session timing are defined in Learn360. Enrolment places students into a published product variant; this page explains the qualification rather than inventing a fixed timetable.',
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
      'Batch details and schedules remain those published in Learn360 for this course.',
    ],
  },
  'o-level-4024': {
    key: 'o-level-4024',
    cardSummary:
      'A Cambridge O Level mathematics pathway focused on secure methods, clear reasoning and steady examination preparation.',
    detailOverview:
      'This O Level mathematics pathway supports secondary learners preparing for Cambridge International assessment in mathematics.',
    detailBody: [
      'Content follows the qualification associated with the published Learn360 course. Use the syllabus code on the course card for the precise Cambridge specification.',
    ],
  },
  'igcse-0580': {
    key: 'igcse-0580',
    cardSummary:
      'Cambridge IGCSE Mathematics preparation covering fluency, reasoning and applied problem-solving for an international secondary award.',
    detailOverview:
      'This IGCSE mathematics pathway supports learners working toward Cambridge IGCSE Mathematics when batches are published in Learn360.',
    detailBody: [
      'Detailed topic emphasis follows the live course record and the official Cambridge syllabus for 0580.',
    ],
  },
  'a-level-9709': {
    key: 'a-level-9709',
    cardSummary:
      'AS & A Level mathematics study for students progressing into advanced pure and applied secondary mathematics.',
    detailOverview:
      'This AS & A Level mathematics pathway supports learners preparing for Cambridge International Mathematics 9709 when cohorts are available in Learn360.',
    detailBody: [
      'Unit choices and batch schedules are defined by the published Learn360 course, not by this overview.',
    ],
  },
};

export const PRICE_TO_BE_LISTED = 'To Be Listed';

export function resolveCoursePresentation(course: {
  syllabusCode: string | null;
  qualification: QualificationLevelId;
  subject?: string;
}): CoursePresentation | null {
  if (course.syllabusCode && coursePresentations[course.syllabusCode]) {
    return coursePresentations[course.syllabusCode];
  }
  // Legacy keys for mathematics pathways when syllabus code is absent.
  if (course.subject && /math/i.test(course.subject)) {
    if (course.qualification === 'o-level' && coursePresentations['o-level-4024']) {
      return coursePresentations['o-level-4024'];
    }
    if (course.qualification === 'igcse' && coursePresentations['igcse-0580']) {
      return coursePresentations['igcse-0580'];
    }
    if (course.qualification === 'a-level' && coursePresentations['a-level-9709']) {
      return coursePresentations['a-level-9709'];
    }
  }
  return null;
}

export function courseCardDescription(course: CatalogueCourse, apiSummary?: string) {
  const local = resolveCoursePresentation(course);
  if (local?.cardSummary) return local.cardSummary;
  if (apiSummary?.trim()) return apiSummary.trim();
  return '';
}

export function courseDetailCopy(course: CatalogueCourse) {
  return resolveCoursePresentation(course);
}
