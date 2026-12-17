import { describe, expect, it } from 'vitest';
import { coursesHref, LEVEL_OPTIONS, recommendPathway, registerHref, summaryFromParams, type QuizAnswers } from './pathwayFinder';

const base: QuizAnswers = { level: 'o2', session: 'mj2027', subjects: [], goal: 'fresh' };

describe('recommendPathway', () => {
  it('suggests subject-specific tuition for a 1–2 subject retake or improvement', () => {
    expect(recommendPathway({ ...base, goal: 'retake', subjects: ['Physics'] }).pathway).toBe('subject-specific');
    expect(recommendPathway({ ...base, goal: 'improve', subjects: ['Physics', 'Chemistry'] }).pathway).toBe('subject-specific');
  });

  it('falls through to the level rules for broader goals', () => {
    expect(recommendPathway({ ...base, goal: 'improve', subjects: ['Physics', 'Chemistry', 'Biology'] }).pathway).toBe('o2');
    expect(recommendPathway({ ...base, level: 'o2', subjects: ['Physics'] }).pathway).toBe('o2');
    expect(recommendPathway({ ...base, level: 'o3' }).pathway).toBe('o3');
    expect(recommendPathway({ ...base, level: 'a-level' }).pathway).toBe('as-a-level');
    expect(recommendPathway({ ...base, level: 'pre' }).pathway).toBe('o-level');
  });

  it('offers exactly the four current levels', () => {
    expect(LEVEL_OPTIONS.map((o) => o.value)).toEqual(['pre', 'o2', 'o3', 'a-level']);
  });

  it('keeps the level in subject-specific advice, the course list and the form link', () => {
    const o3 = { ...base, level: 'o3' as const, goal: 'retake' as const, subjects: ['Physics'] };
    expect(recommendPathway(o3).reason).toContain('O3');
    expect(coursesHref(o3)).toBe('/courses?level=o-level');
    expect(coursesHref({ ...base, level: 'a-level' })).toBe('/courses?level=a-level');
    expect(registerHref(o3, 'subject-specific')).toContain('level=o-level&class=o3');
  });

  it('round-trips answers through URL params into a readable summary', () => {
    const answers: QuizAnswers = { level: 'o3', session: 'on2027', subjects: ['Physics', 'Chemistry'], goal: 'fresh' };
    const summary = summaryFromParams(new URL(registerHref(answers, 'o3'), 'https://x.test').searchParams);
    expect(summary).toContain('Pathway finder suggestion: O Level · O3');
    expect(summary).toContain('Current level: Class 11 · O3');
    expect(summary).toContain('Target session: Oct/Nov 2027');
    expect(summary).toContain('Subjects: Physics, Chemistry');
    expect(summaryFromParams(new URLSearchParams('topic=admissions'))).toBe('');
  });
});
