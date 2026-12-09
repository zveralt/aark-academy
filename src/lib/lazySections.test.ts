import { beforeEach, describe, expect, it } from 'vitest';
import { queueSectionWarmup, resetSectionWarmupForTests, startSectionWarmup } from './lazySections';

/** Manual idle scheduler: each tick() runs one pending idle callback. */
let pending: (() => void)[] = [];
const tick = () => pending.shift()?.();

beforeEach(() => {
  pending = [];
  resetSectionWarmupForTests((run) => pending.push(run));
});

describe('section warm-up', () => {
  it('builds nothing until warm-up starts', () => {
    const built: string[] = [];
    queueSectionWarmup(() => built.push('about'));
    expect(pending).toHaveLength(0);
    expect(built).toEqual([]);
  });

  it('builds queued sections in page order, one per idle period', () => {
    const built: string[] = [];
    queueSectionWarmup(() => built.push('about'));
    queueSectionWarmup(() => built.push('faculty'));
    queueSectionWarmup(() => built.push('fees'));
    startSectionWarmup();

    tick();
    expect(built).toEqual(['about']);
    tick();
    expect(built).toEqual(['about', 'faculty']);
    tick();
    expect(built).toEqual(['about', 'faculty', 'fees']);
    expect(pending).toHaveLength(0);
  });

  it('skips a section that already loaded by scrolling', () => {
    const built: string[] = [];
    queueSectionWarmup(() => built.push('about'));
    const drop = queueSectionWarmup(() => built.push('faculty'));
    queueSectionWarmup(() => built.push('fees'));
    drop();
    startSectionWarmup();
    tick();
    tick();
    expect(built).toEqual(['about', 'fees']);
  });

  it('builds sections queued after warm-up has started', () => {
    const built: string[] = [];
    startSectionWarmup();
    queueSectionWarmup(() => built.push('late'));
    tick();
    expect(built).toEqual(['late']);
  });
});
