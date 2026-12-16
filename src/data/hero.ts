/**
 * Homepage hero data. No prices here: fees live only in the Fees & timetable section.
 */
import { facultyMembers } from './faculty';
import { batchStarts, formatBatchDate } from './timetable';

/** The six teachers on the hero, in order (faculty ids). */
export const heroFacultyIds = ['khurram-hussain', 'zain-merchant', 'saeed-surti', 'yousuf-panwala', 'adeel-paperwala', 'babar-hussain'];

export const heroFaculty = heroFacultyIds.map((id) => {
  const member = facultyMembers.find((m) => m.id === id);
  if (!member) throw new Error(`heroFacultyIds lists unknown teacher "${id}"`);
  return member;
});

/** "40+" from the faculty count, rounded down to the nearest 10 (never hard-coded). */
export function countLabel(count: number) {
  return `${Math.max(10, Math.floor(count / 10) * 10)}+`;
}
export const teacherCountLabel = countLabel(facultyMembers.length);

/**
 * The hero's batch line: the first group with a published start date. While none is published it is
 * a placeholder ("[date]", "[n]"), drawn in the PLACEHOLDER style.
 */
export function heroBatchLine() {
  const real = Object.values(batchStarts).find((b) => b.date && !b.placeholder);
  if (!real?.date) return { placeholder: true as const, date: '[date]', seats: '[n] seats left' };
  return {
    placeholder: false as const,
    sample: Boolean(real.sample),
    date: formatBatchDate(real.date),
    seats: typeof real.seatsLeft === 'number' ? `${real.seatsLeft} seats left` : null,
  };
}
