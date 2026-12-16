import { describe, expect, it } from 'vitest';
import { facultyProfiles } from './facultyProfiles';
import { countLabel, heroBatchLine, heroFaculty, heroFacultyIds } from './hero';
import { proofStats } from './proof';
import { testimonials } from './testimonials';
import { batchStarts } from './timetable';

describe('hero data', () => {
  it('rounds the teacher count down to the nearest 10', () => {
    expect(countLabel(49)).toBe('40+');
    expect(countLabel(32)).toBe('30+');
    expect(countLabel(40)).toBe('40+');
  });

  it('resolves the six hero teachers in order', () => {
    expect(heroFaculty.map((m) => m.id)).toEqual(heroFacultyIds);
    expect(heroFaculty).toHaveLength(6);
  });

  it('shows the sample batch line with the Sample tag on the live build', () => {
    expect(heroBatchLine()).toEqual({ placeholder: false, sample: true, date: '12 Jan', seats: '8 seats left' });
  });
});

describe('invented content is always tagged on the live build', () => {
  it('marks every sample proof stat, testimonial and batch start', () => {
    expect(proofStats.length).toBeGreaterThan(0);
    expect(proofStats.every((s) => s.sample || s.placeholder)).toBe(true);
    expect(testimonials.every((t) => t.sample || t.placeholder)).toBe(true);
    expect(Object.values(batchStarts).every((b) => b.sample || b.placeholder)).toBe(true);
  });

  it('keeps the six hero teachers’ background/results as placeholders (not shown)', () => {
    expect(heroFacultyIds.every((id) => facultyProfiles[id]?.placeholder)).toBe(true);
  });
});
