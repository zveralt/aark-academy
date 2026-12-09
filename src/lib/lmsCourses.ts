export type LmsBatch = {
  id: string;
  title: string;
  summary: string;
  description?: string;
  status: string;
  pricingStatus?: string;
  starts: string;
  ends: string;
  courseId: string;
  courseTitle: string;
  thumbnail?: string;
  visible?: boolean;
};

/** Cambridge qualification level for catalogue organisation (not subject-specific). */
export type QualificationLevelId = 'o-level' | 'igcse' | 'a-level' | 'other';

/** @deprecated Prefer QualificationLevelId — retained for older math-pathway keys in presentation maps. */
export type MathQualificationId =
  | 'o-level-4024'
  | 'igcse-0580'
  | 'a-level-9709'
  | 'other-math'
  | 'other'
  | QualificationLevelId;

export type CatalogueCourse = {
  courseId: string;
  courseTitle: string;
  slug: string;
  /** Qualification level used for catalogue sections and filters. */
  qualification: QualificationLevelId;
  /** Human subject label derived from Learn360 course titles. */
  subject: string;
  syllabusCode: string | null;
  batches: LmsBatch[];
};

export const qualificationLevels: {
  id: Exclude<QualificationLevelId, 'other'>;
  label: string;
  shortLabel: string;
  summary: string;
}[] = [
  {
    id: 'o-level',
    label: 'O Level',
    shortLabel: 'O Level',
    summary: 'Cambridge O Level programmes across subjects published in Learn360.',
  },
  {
    id: 'igcse',
    label: 'IGCSE',
    shortLabel: 'IGCSE',
    summary: 'Cambridge IGCSE programmes across subjects published in Learn360.',
  },
  {
    id: 'a-level',
    label: 'AS & A Level',
    shortLabel: 'AS & A Level',
    summary: 'Cambridge International AS & A Level programmes across subjects published in Learn360.',
  },
];

/** Backward-compatible alias used by older UI imports. */
export const mathQualifications = qualificationLevels.map((item) => ({
  id: item.id as MathQualificationId,
  label: item.label,
  code: item.shortLabel,
  summary: item.summary,
}));

export function slugifyCourse(courseTitle: string, courseId: string) {
  const base = courseTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return `${base || 'course'}-${courseId}`;
}

function titleCase(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

export function extractSubjectName(courseTitle: string, batchTitle = '') {
  const source = (courseTitle || batchTitle).trim();
  if (!source) return 'General';
  let cleaned = source
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\b(40\d{2}|05\d{2}|97\d{2}|22\d{2}|50\d{2}|70\d{2}|32\d{2}|11\d{2}|20\d{2})\b/g, ' ')
    .replace(/\b(o[- ]?level|igcse|a[- ]?level|as\b|gce|cambridge|international|yp|by\s+sir\s+\w+)\b/gi, ' ')
    .replace(/\b(may|june|oct|october|nov|november|mj|m\/j|2027|207)\b/gi, ' ')
    .replace(/[^a-zA-Z&\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) cleaned = source.replace(/\d+/g, ' ').replace(/\s+/g, ' ').trim() || 'General';
  return titleCase(cleaned);
}

export function classifyBatch(batch: LmsBatch): {
  qualification: QualificationLevelId;
  syllabusCode: string | null;
  subject: string;
} {
  const haystack = `${batch.courseTitle} ${batch.title}`.toLowerCase();
  let qualification: QualificationLevelId = 'other';
  let syllabusCode: string | null = null;

  if (/\b9709\b/.test(haystack) || /\ba[\s-]?level\b/.test(haystack) || /\bas\b/.test(haystack) || /\bgce\b/.test(haystack)) {
    qualification = 'a-level';
  } else if (/\b0580\b/.test(haystack) || /\bigcse\b/.test(haystack)) {
    qualification = 'igcse';
  } else if (/\b4024\b/.test(haystack) || /\b4037\b/.test(haystack) || /\bo[\s-]?level\b/.test(haystack)) {
    qualification = 'o-level';
  }

  if (/\b9709\b/.test(haystack)) syllabusCode = '9709';
  else if (/\b0580\b/.test(haystack)) syllabusCode = '0580';
  else if (/\b4024\b/.test(haystack)) syllabusCode = '4024';
  else if (/\b4037\b/.test(haystack)) syllabusCode = '4037';
  else {
    const match = haystack.match(/\b(\d{4})\b/);
    if (match) syllabusCode = match[1];
  }

  // Syllabus codes that imply level when title lacks explicit wording.
  if (qualification === 'other' && syllabusCode) {
    if (syllabusCode === '9709') qualification = 'a-level';
    else if (syllabusCode === '0580') qualification = 'igcse';
    else if (syllabusCode === '4024' || syllabusCode === '4037') qualification = 'o-level';
    // Many Cambridge O Level subject codes fall in common secondary ranges when "O Level" isn't in the title —
    // keep as other unless we have stronger signals; Learn360 titles usually include the subject name.
  }

  return {
    qualification,
    syllabusCode,
    subject: extractSubjectName(batch.courseTitle, batch.title),
  };
}

export function isMayJune2027(batch: LmsBatch) {
  const haystack = `${batch.title} ${batch.courseTitle} ${batch.starts} ${batch.ends}`.toLowerCase();
  return (
    /may\s*\/?\s*june\s*2027|mj\s*2027|m\/j\s*2027|may june 2027|may\/june 2027/.test(haystack) ||
    (/2027/.test(haystack) && /may|june|mj\b/.test(haystack)) ||
    /may\s*june\s*207\b/.test(haystack)
  );
}

export function groupCourses(batches: LmsBatch[]): CatalogueCourse[] {
  const map = new Map<string, CatalogueCourse>();
  for (const batch of batches) {
    if (!batch.courseId && !batch.courseTitle) continue;
    const key = batch.courseId || batch.courseTitle;
    const classified = classifyBatch(batch);
    const existing = map.get(key);
    if (existing) {
      existing.batches.push(batch);
      continue;
    }
    const courseTitle = batch.courseTitle || batch.title;
    const courseId = batch.courseId || batch.id;
    map.set(key, {
      courseId,
      courseTitle,
      slug: slugifyCourse(courseTitle, courseId),
      qualification: classified.qualification,
      subject: classified.subject,
      syllabusCode: classified.syllabusCode,
      batches: [batch],
    });
  }
  return [...map.values()].sort((a, b) => {
    const subjectCmp = a.subject.localeCompare(b.subject);
    if (subjectCmp !== 0) return subjectCmp;
    return a.courseTitle.localeCompare(b.courseTitle);
  });
}

export function listSubjects(courses: CatalogueCourse[], level?: QualificationLevelId | '') {
  const set = new Set<string>();
  for (const course of courses) {
    if (level && course.qualification !== level) continue;
    if (course.subject) set.add(course.subject);
  }
  return [...set].sort((a, b) => a.localeCompare(b));
}

export async function fetchCatalogueBatches(query = '') {
  const response = await fetch(`/api/lms/batches${query}`);
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(typeof data?.error === 'string' ? data.error : 'Learn360 did not return courses.');
  }
  return (Array.isArray(data?.batches) ? data.batches : []) as LmsBatch[];
}

export function findCourseBySlug(courses: CatalogueCourse[], slug: string) {
  return courses.find((course) => course.slug === slug || course.courseId === slug);
}

/**
 * Link to the homepage signup form, pre-filled with the course level and the chosen batch
 * (admissions see the batch in the registration and enrol the student after fees).
 */
export function signupHref(options: { qualification?: QualificationLevelId; courseTitle?: string; batchTitle?: string }) {
  const params = new URLSearchParams();
  if (options.qualification && options.qualification !== 'other') params.set('level', options.qualification);
  const batch = [options.courseTitle, options.batchTitle].filter(Boolean).join(' · ');
  if (batch) params.set('batch', batch.slice(0, 80));
  const query = params.toString();
  return `/${query ? `?${query}` : ''}#register`;
}

/** Map legacy math-only query values to current level filters. */
export function normalizeLevelParam(value: string | null): QualificationLevelId | '' {
  if (!value) return '';
  if (value === 'o-level' || value === 'o-level-4024' || value === 'other-math') return 'o-level';
  if (value === 'igcse' || value === 'igcse-0580') return 'igcse';
  if (value === 'a-level' || value === 'a-level-9709' || value === 'gce') return 'a-level';
  if (value === 'other') return 'other';
  return '';
}
