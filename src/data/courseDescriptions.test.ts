import { describe, expect, it } from 'vitest';
import { PRICE_TO_BE_LISTED, courseCardDescription, resolveCoursePresentation } from './courseDescriptions';
import type { CatalogueCourse } from '@/lib/lmsCourses';

const base = (overrides: Partial<CatalogueCourse>): CatalogueCourse => ({
  courseId: '1',
  courseTitle: 'Test',
  slug: 'test-1',
  qualification: 'o-level',
  subject: 'Mathematics',
  syllabusCode: '4024',
  batches: [],
  ...overrides,
});

describe('courseDescriptions', () => {
  it('maps descriptions by syllabus code rather than array order', () => {
    expect(resolveCoursePresentation(base({ syllabusCode: '4024' }))?.key).toBe('4024');
    expect(resolveCoursePresentation(base({ syllabusCode: '0580', qualification: 'igcse' }))?.key).toBe('0580');
    expect(resolveCoursePresentation(base({ syllabusCode: '9709', qualification: 'a-level' }))?.key).toBe('9709');
  });

  it('returns distinct card copy per mathematics syllabus', () => {
    const o = courseCardDescription(base({ syllabusCode: '4024' }));
    const ig = courseCardDescription(base({ syllabusCode: '0580', qualification: 'igcse' }));
    const a = courseCardDescription(base({ syllabusCode: '9709', qualification: 'a-level' }));
    expect(o).toContain('4024');
    expect(ig).toContain('0580');
    expect(a).toContain('9709');
    expect(new Set([o, ig, a]).size).toBe(3);
  });

  it('keeps the pricing label honest', () => {
    expect(PRICE_TO_BE_LISTED).toBe('To Be Listed');
  });
});
