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

  it('shows the batch line as a placeholder until a real date is set', () => {
    expect(heroBatchLine()).toEqual({ placeholder: true, date: '[date]', seats: '[n] seats left' });
  });
});

describe('placeholders are flagged in data', () => {
  it('marks every unfilled proof, testimonial, batch start and teacher background', () => {
    expect(proofStats.filter((s) => s.placeholder)).toHaveLength(3);
    expect(testimonials.filter((t) => t.placeholder)).toHaveLength(3);
    expect(Object.values(batchStarts).filter((b) => b.placeholder)).toHaveLength(4);
    expect(heroFacultyIds.every((id) => facultyProfiles[id]?.placeholder)).toBe(true);
  });
});
