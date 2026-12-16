/**
 * Course catalogue, built on the website (not fetched from the LMS).
 *
 * One course per (level, subject) that has at least one teacher, derived from data/faculty so the
 * two can't drift. Fees come from the March 2026 flyer (data/fees `flyerFees`), except the O2
 * subjects, whose published per-subject fees are more specific. Schedules come from
 * data/timetable where published; otherwise the page shows "To be announced".
 */
import { courseCardDescription, resolveCoursePresentation } from './courseDescriptions';
import {
  facultyMembers,
  LEVEL_LABEL,
  LEVEL_SLUG,
  levelFromSlug,
  subjectRank,
  subjectsAt,
  SUBJECT_ORDER,
  type FacultyLevel,
  type FacultyMember,
} from './faculty';
import { facultyProfiles } from './facultyProfiles';
import { flyerFees, subjectFees } from './fees';
import { timetable, type ClassSlot } from './timetable';

export const TBA = 'To be announced';

export type Course = {
  level: FacultyLevel;
  levelSlug: 'o-level' | 'a-level';
  levelLabel: string;
  /** "O Level / IGCSE" or "AS & A Level". */
  levelTag: string;
  subject: string;
  subjectSlug: string;
  /** "/courses/o-level/accounting" */
  href: string;
  syllabusCode: string | null;
  description: string;
  fee: { min: number; max?: number };
  /** Published classes (O2/O3 only); empty means "To be announced". */
  schedule: ClassSlot[];
  teachers: FacultyMember[];
};

export const LEVEL_TAG: Record<FacultyLevel, string> = { O: 'O Level / IGCSE', A: 'AS & A Level' };

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Syllabus codes already recorded on teacher profiles: 9xxx is A Level, the rest O Level. */
function syllabusCode(level: FacultyLevel, teachers: FacultyMember[]) {
  for (const teacher of teachers) {
    const codes = (facultyProfiles[teacher.id]?.focus ?? '').split('/').map((c) => c.trim()).filter((c) => /^\d{4}$/.test(c));
    const match = codes.find((code) => (level === 'A') === code.startsWith('9'));
    // A teacher with several subjects can't tell us which code belongs to which subject.
    if (match && teacher.subjects.length === 1) return match;
  }
  return null;
}

function courseFee(level: FacultyLevel, subject: string) {
  if (level === 'A') return { min: flyerFees.aLevelPerSubject };
  const o2 = subjectFees.o2?.find((fee) => fee.subjects.includes(subject));
  return o2 ? { min: o2.min, max: o2.max } : { min: flyerFees.oLevelPerSubject };
}

function courseSchedule(level: FacultyLevel, subject: string) {
  if (level === 'A') return [];
  return [...timetable.o2, ...timetable.o3].filter((slot) => slot.subject === subject);
}

function buildCourse(level: FacultyLevel, subject: string): Course {
  const teachers = facultyMembers.filter((member) => subjectsAt(member, level).includes(subject));
  const code = syllabusCode(level, teachers);
  const subjectSlug = slugify(subject);
  const levelLabel = LEVEL_LABEL[level];
  return {
    level,
    levelSlug: LEVEL_SLUG[level],
    levelLabel,
    levelTag: LEVEL_TAG[level],
    subject,
    subjectSlug,
    href: `/courses/${LEVEL_SLUG[level]}/${subjectSlug}`,
    syllabusCode: code,
    description:
      courseCardDescription({ syllabusCode: code }) ||
      `Live online ${levelLabel} ${subject} classes with Aark Academy faculty, preparing for the Cambridge ${LEVEL_TAG[level]} examination.`,
    fee: courseFee(level, subject),
    schedule: courseSchedule(level, subject),
    teachers,
  };
}

export const courses: Course[] = (['O', 'A'] as const).flatMap((level) => {
  const subjects = new Set(facultyMembers.flatMap((member) => subjectsAt(member, level)));
  return [...subjects].sort((a, b) => subjectRank(a) - subjectRank(b)).map((subject) => buildCourse(level, subject));
});

/** Every subject, in the shared display order (the /courses subject filter). */
export const courseSubjects: string[] = SUBJECT_ORDER.filter((subject) => courses.some((c) => c.subject === subject));

export function findCourse(levelSlug: string | undefined, subjectSlug: string | undefined) {
  const level = levelFromSlug(levelSlug);
  return courses.find((course) => course.level === level && course.subjectSlug === subjectSlug) ?? null;
}

export function courseFor(level: FacultyLevel, subject: string) {
  return courses.find((course) => course.level === level && course.subject === subject) ?? null;
}

export function courseDetail(course: Course) {
  return resolveCoursePresentation({ syllabusCode: course.syllabusCode });
}

/** Lead form on /contact, pre-filled with a course and/or teacher. */
export function applyHref(p: { level?: FacultyLevel; subject?: string; teacher?: string } = {}) {
  const q = new URLSearchParams({ topic: 'programs' });
  if (p.level) q.set('level', LEVEL_SLUG[p.level]);
  if (p.subject) q.set('subject', slugify(p.subject));
  if (p.teacher) q.set('teacher', p.teacher);
  return `/contact?${q.toString()}#inquiry`;
}

export const formatFee = (fee: { min: number; max?: number }) => {
  const f = (n: number) => n.toLocaleString('en-PK');
  return fee.max ? `PKR ${f(fee.min)}–${f(fee.max)}` : `PKR ${f(fee.min)}`;
};

export const DAY_LABEL: Record<ClassSlot['day'], string> = {
  mon: 'Mon',
  tue: 'Tue',
  wed: 'Wed',
  thu: 'Thu',
  fri: 'Fri',
  sat: 'Sat',
  sun: 'Sun',
};

/** "7:00 pm" from "19:00". */
export function formatTime(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  return `${((h! + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h! >= 12 ? 'pm' : 'am'}`;
}
