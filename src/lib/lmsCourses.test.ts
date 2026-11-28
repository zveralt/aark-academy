import { describe, expect, it } from 'vitest';
import {
  classifyBatch,
  extractSubjectName,
  groupCourses,
  isMayJune2027,
  normalizeLevelParam,
  portalRegisterHref,
  slugifyCourse,
  type LmsBatch,
} from './lmsCourses';

const sample: LmsBatch = {
  id: '25620',
  title: 'MATHEMATICS By Sir Yousuf Panwala MJ 2027',
  summary: '',
  status: 'Published',
  pricingStatus: 'Paid',
  starts: '',
  ends: '',
  courseId: '17222',
  courseTitle: 'MATHEMATICS (YP) 4024',
};

describe('lmsCourses helpers', () => {
  it('classifies by qualification level and subject, not maths-only buckets', () => {
    expect(classifyBatch(sample)).toMatchObject({
      qualification: 'o-level',
      syllabusCode: '4024',
      subject: 'Mathematics',
    });
    expect(
      classifyBatch({
        ...sample,
        courseTitle: 'BIOLOGY 5090',
        title: 'BIOLOGY cohort',
      }).subject,
    ).toBe('Biology');
  });

  it('extracts clean subject labels from Learn360 titles', () => {
    expect(extractSubjectName('ADDITIONAL MATHEMATICS 4037')).toMatch(/Additional Mathematics/i);
    expect(extractSubjectName('MATHEMATICS (YP) 4024')).toBe('Mathematics');
  });

  it('detects May/June 2027 session labels including Learn360 typos', () => {
    expect(isMayJune2027(sample)).toBe(true);
    expect(
      isMayJune2027({
        ...sample,
        title: 'ADDITIONAL MATHEMATICS May June 207',
      }),
    ).toBe(true);
    expect(isMayJune2027({ ...sample, title: 'Spring cohort', courseTitle: 'MATHEMATICS 4024' })).toBe(false);
  });

  it('groups batches by course and builds stable slugs', () => {
    const courses = groupCourses([
      sample,
      { ...sample, id: '25621', title: 'Extra batch', courseTitle: 'MATHEMATICS (YP) 4024' },
    ]);
    expect(courses).toHaveLength(1);
    expect(courses[0]?.batches).toHaveLength(2);
    expect(courses[0]?.qualification).toBe('o-level');
    expect(courses[0]?.slug).toBe(slugifyCourse(sample.courseTitle, sample.courseId));
  });

  it('normalises legacy maths qualification query params to levels', () => {
    expect(normalizeLevelParam('o-level-4024')).toBe('o-level');
    expect(normalizeLevelParam('igcse')).toBe('igcse');
  });

  it('preserves course and batch selection in portal registration links', () => {
    expect(portalRegisterHref({ courseId: '17222', batchId: '25620', mode: 'register' })).toBe(
      '/student-portal?intent=enrol&mode=register&courseId=17222&batchId=25620',
    );
  });
});
