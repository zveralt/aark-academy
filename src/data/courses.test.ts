import { describe, expect, it } from 'vitest';
import { applyHref, courses, courseSubjects, findCourse } from './courses';

describe('courses', () => {
  it('derives 15 O Level and 13 A Level courses from the faculty', () => {
    expect(courses.filter((c) => c.level === 'O').map((c) => c.subject)).toEqual([
      'Islamiyat', 'Pakistan Studies', 'Urdu', 'English', 'Mathematics', 'Additional Mathematics', 'Computer Science',
      'Physics', 'Chemistry', 'Biology', 'Accounting', 'Business Studies', 'Economics', 'Sociology', 'Environmental Management',
    ]);
    expect(courses.filter((c) => c.level === 'A').map((c) => c.subject)).toEqual([
      'Urdu', 'English', 'Mathematics', 'Computer Science', 'Physics', 'Chemistry', 'Biology', 'Accounting',
      'Business Studies', 'Economics', 'Sociology', 'Psychology', 'Law',
    ]);
    expect(courses.every((c) => c.teachers.length > 0)).toBe(true);
    expect(courseSubjects).toHaveLength(17);
  });

  it('uses flyer fees, keeping the O2 per-subject fees', () => {
    expect(findCourse('o-level', 'accounting')!.fee).toEqual({ min: 6000 });
    expect(findCourse('a-level', 'law')!.fee).toEqual({ min: 9000 });
    expect(findCourse('o-level', 'islamiyat')!.fee).toEqual({ min: 10000, max: 15000 });
  });

  it('builds the lead-form link', () => {
    expect(applyHref({ level: 'O', subject: 'Business Studies', teacher: 'saeed-surti' })).toBe(
      '/contact?topic=programs&level=o-level&subject=business-studies&teacher=saeed-surti#inquiry',
    );
  });
});
