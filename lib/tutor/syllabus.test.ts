import { describe, expect, it } from 'vitest';
import { getQualification, getTopic, qualificationIds, qualifications } from './syllabus';

describe('syllabus', () => {
  it('exposes the three mathematics qualifications', () => {
    expect(qualificationIds).toEqual(['o-level-4024', 'igcse-0580', 'a-level-9709']);
    expect(qualifications).toHaveLength(3);
  });

  it('validates topics per qualification', () => {
    expect(getTopic('o-level-4024', 'algebra')?.name).toBe('Algebra');
    expect(getTopic('igcse-0580', 'coordinate-geometry')?.name).toBe('Coordinate geometry');
    expect(getTopic('a-level-9709', 'differentiation')?.name).toBe('Differentiation');
    expect(getTopic('o-level-4024', 'differentiation')).toBeUndefined();
    expect(getTopic('missing', 'algebra')).toBeUndefined();
  });

  it('keeps O Level boundary free of calculus teaching', () => {
    const oLevel = getQualification('o-level-4024');
    expect(oLevel?.syllabusBoundary).toMatch(/do not teach calculus/i);
    expect(oLevel?.syllabusBoundary).toMatch(/do not differentiate or integrate/i);
    expect(oLevel?.topics.some((topic) => topic.id === 'differentiation')).toBe(false);
  });

  it('keeps IGCSE boundary free of calculus teaching', () => {
    const igcse = getQualification('igcse-0580');
    expect(igcse?.syllabusBoundary).toMatch(/do not teach calculus/i);
    expect(igcse?.topics.some((topic) => topic.id === 'differentiation')).toBe(false);
  });

  it('allows differentiation inside A Level 9709', () => {
    const aLevel = getQualification('a-level-9709');
    expect(aLevel?.syllabusBoundary).toMatch(/differentiation and integration/i);
    expect(getTopic('a-level-9709', 'differentiation')).toBeTruthy();
  });
});
