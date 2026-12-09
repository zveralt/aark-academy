import { describe, expect, it } from 'vitest';
import { answersToParams, recommendPathway, summaryFromParams, type QuizAnswers } from './pathwayFinder';

const base: QuizAnswers = { level: 'o-level', session: 'mj2027', subjects: [], goal: 'fresh' };

describe('recommendPathway', () => {
  it('suggests subject-specific tuition for a 1–2 subject retake or improvement', () => {
    expect(recommendPathway({ ...base, goal: 'retake', subjects: ['Physics'] }).pathway).toBe('subject-specific');
    expect(recommendPathway({ ...base, goal: 'improve', subjects: ['Physics', 'Chemistry'] }).pathway).toBe('subject-specific');
  });

  it('falls through to the level rules for broader goals', () => {
    expect(recommendPathway({ ...base, goal: 'improve', subjects: ['Physics', 'Chemistry', 'Biology'] }).pathway).toBe('o-level');
    expect(recommendPathway({ ...base, level: 'igcse', subjects: ['Physics'] }).pathway).toBe('igcse');
    expect(recommendPathway({ ...base, level: 'post-o' }).pathway).toBe('as-a-level');
    expect(recommendPathway({ ...base, level: 'a-level' }).pathway).toBe('as-a-level');
    expect(recommendPathway({ ...base, level: 'pre' }).pathway).toBe('o-level');
  });

  it('round-trips answers through URL params into a readable summary', () => {
    const answers: QuizAnswers = { level: 'igcse', session: 'on2027', subjects: ['Physics', 'Chemistry'], goal: 'fresh' };
    const summary = summaryFromParams(answersToParams(answers, 'igcse'));
    expect(summary).toContain('Pathway finder suggestion: IGCSE');
    expect(summary).toContain('Target session: Oct/Nov 2027');
    expect(summary).toContain('Subjects: Physics, Chemistry');
    expect(summaryFromParams(new URLSearchParams('topic=admissions'))).toBe('');
  });
});
