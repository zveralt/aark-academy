import { useSyncExternalStore } from 'react';

/** Saved on this device only (localStorage). Every access is wrapped in try/catch. */
const KEY = 'aark.paperProgress.v1';

export type Attempt = {
  paperKey: string;
  /** Epoch ms when the attempt finished. */
  at: number;
  seconds: number;
  score: number;
  outOf: number;
};

export type Progress = {
  /** paperKey → epoch ms when marked done. */
  done: Record<string, number>;
  attempts: Attempt[];
};

const EMPTY: Progress = { done: {}, attempts: [] };

function read(): Progress {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!raw || typeof raw !== 'object') return EMPTY;
    const done = raw.done && typeof raw.done === 'object' ? (raw.done as Record<string, number>) : {};
    const attempts = Array.isArray(raw.attempts)
      ? (raw.attempts as Attempt[]).filter((a) => a && typeof a.paperKey === 'string' && Number.isFinite(a.seconds) && Number.isFinite(a.score) && Number.isFinite(a.outOf))
      : [];
    return { done, attempts };
  } catch {
    return EMPTY;
  }
}

let snapshot: Progress | null = null;
const listeners = new Set<() => void>();

function emit(next: Progress) {
  snapshot = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable — progress lives for this page view only */
  }
  listeners.forEach((l) => l());
}

const getSnapshot = () => (snapshot ??= read());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useProgress() {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
}

export const progressActions = {
  setDone(paperKey: string, done: boolean) {
    const cur = getSnapshot();
    const next = { ...cur.done };
    if (done) next[paperKey] = Date.now();
    else delete next[paperKey];
    emit({ ...cur, done: next });
  },
  addAttempt(a: Attempt) {
    const cur = getSnapshot();
    emit({ done: { ...cur.done, [a.paperKey]: a.at }, attempts: [...cur.attempts, a] });
  },
  reset() {
    emit({ done: {}, attempts: [] });
  },
};
