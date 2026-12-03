import { describe, expect, it } from 'vitest';
import { pastPapers, type PastPaper } from '@/data/pastPapers';
import { fileCode, filtersFromParams, filtersToParams, formatDuration, groupByTopic, hubLevelOf, isLinked, levelSummary, normalizePapers, searchPapers, sessionsIn, sortNewest, yearsIn } from './pastPapers';

const papers = normalizePapers(pastPapers);

describe('normalizePapers', () => {
  it('merges legacy one-entry-per-file data into one paper', () => {
    const base = { level: 'IGCSE', subject: 'Physics', code: '0625', year: 2024, session: 'Feb/Mar', paper: 4, variant: 2 } as const;
    const legacy: PastPaper[] = [
      { id: 'a', ...base, type: 'qp', url: '/qp.pdf' },
      { id: 'b', ...base, type: 'ms', url: '/ms.pdf' },
    ];
    const [p] = normalizePapers(legacy);
    expect(normalizePapers(legacy)).toHaveLength(1);
    expect(p).toMatchObject({ id: 'a', qpUrl: '/qp.pdf', msUrl: '/ms.pdf' });
    expect(p).not.toHaveProperty('type');
  });

  it('keeps the seed as one paper per entry', () => {
    expect(papers).toHaveLength(pastPapers.length);
  });
});

describe('derived data', () => {
  it('splits AS & A Level into AS and A2 and summarises each level', () => {
    expect(papers.filter((p) => hubLevelOf(p) === 'a2').every((p) => p.level === 'AS & A Level' && p.stage === 'A2')).toBe(true);
    const a2 = levelSummary(papers, 'a2');
    expect(a2.subtitle).toMatch(/^\d{4}(, \d{4})* · P/);
    expect(a2.count).toBeGreaterThan(0);
    const total = (['o-level', 'igcse', 'as', 'a2'] as const).reduce((n, l) => n + levelSummary(papers, l).count, 0);
    expect(total).toBe(papers.length);
  });

  it('derives sessions and years from the data, newest first', () => {
    const base = { level: 'IGCSE', subject: 'Mathematics', code: '0580', paper: 2, variant: 1 } as const;
    const sample = normalizePapers([
      { id: 'x1', ...base, year: 2023, session: 'Oct/Nov' },
      { id: 'x2', ...base, year: 2025, session: 'Feb/Mar' },
      { id: 'x3', ...base, year: 2024, session: 'May/Jun' },
    ]);
    expect(sessionsIn(sample)).toEqual(['Feb/Mar', 'May/Jun', 'Oct/Nov']);
    expect(yearsIn(sample)).toEqual([2025, 2024, 2023]);
    const sorted = sortNewest(sample);
    expect(sorted[0].year).toBe(2025);
    expect(sorted[sorted.length - 1].year).toBe(2023);
  });

  it('treats "#" placeholders as not linked; every seeded paper links to Cambridge', () => {
    expect(isLinked('#')).toBe(false);
    expect(isLinked('')).toBe(false);
    expect(isLinked('https://example.org/a.pdf')).toBe(true);
    expect(papers.every((p) => isLinked(p.qpUrl) && p.qpUrl!.startsWith('https://www.cambridgeinternational.org/'))).toBe(true);
  });
});

describe('phase 2 helpers', () => {
  it('searches title, topic, topics and file code', () => {
    const a2 = papers.filter((p) => hubLevelOf(p) === 'a2');
    const pure3 = searchPapers(a2, 'pure 3');
    expect(pure3.length).toBeGreaterThan(0);
    expect(pure3.every((p) => p.paper === 3)).toBe(true);
    expect(searchPapers(a2, 'pure mechanics')).toHaveLength(0);
    expect(searchPapers(papers, '9709/31').map((p) => p.id)).toEqual(['9709-s24-31']);
    expect(searchPapers(papers, 'poisson').map((p) => p.paper)).toEqual([6]);
    expect(searchPapers(papers, '')).toHaveLength(papers.length);
  });
  it('codes single-variant papers as /0n and others as /pv', () => {
    const byId = (id: string) => papers.find((p) => p.id === id)!;
    expect(fileCode(byId('2059-s24-01'))).toBe('2059/01');
    expect(fileCode(byId('9709-s24-31'))).toBe('9709/31');
  });

  it('formats durations and groups by topic', () => {
    expect(formatDuration(110)).toBe('1h 50m');
    expect(formatDuration(120)).toBe('2h');
    expect(formatDuration(45)).toBe('45m');
    expect(formatDuration(undefined)).toBeNull();
    const groups = groupByTopic(papers.filter((p) => hubLevelOf(p) === 'a2'));
    expect(groups.map(([t]) => t)).toContain('Vectors');
  });
  it('round-trips filters through URL params and omits defaults', () => {
    const defaults = { level: 'o-level' as const, sessions: ['Feb/Mar', 'May/Jun', 'Oct/Nov'] as PastPaper['session'][] };
    const f = { level: 'a2' as const, sessions: ['May/Jun'] as PastPaper['session'][], year: 2025, q: 'pure' };
    const params = filtersToParams(f, defaults);
    expect(params.toString()).toBe('level=a2&session=may-jun&year=2025&q=pure');
    expect(filtersFromParams(params, defaults)).toEqual(f);
    expect(filtersToParams({ ...defaults, year: null, q: ' ' }, defaults).toString()).toBe('');
    expect(filtersFromParams(new URLSearchParams('level=zzz&session=bad&year=x'), defaults)).toEqual({ ...defaults, sessions: [], year: null, q: '' });
  });
});
