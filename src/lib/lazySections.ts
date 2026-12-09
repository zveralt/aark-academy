/** Set when something needs every section on the page (e.g. a #hash link) — see loadAllSections(). */
let loadAll = false;
const listeners = new Set<() => void>();
export const subscribeLoadAll = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

/** Mount every pending LazySection now (used before scrolling to an in-page anchor). */
export function loadAllSections() {
  if (loadAll) return;
  loadAll = true;
  listeners.forEach((fn) => fn());
}

export const isLoadAll = () => loadAll;

/*
 * Warm-up: build the below-the-fold sections ahead of the visitor, one at a time while the
 * browser is idle, so scrolling never has to wait for a section to download and render
 * (that mid-scroll work was what made scrolling jittery).
 *
 * It starts on the first interaction (pointer, key, touch, wheel or scroll) or WARMUP_DELAY_MS
 * after load, whichever comes first, so the initial page load and its Lighthouse score stay as they are.
 */
export const WARMUP_DELAY_MS = 5000;
const WARMUP_EVENTS = ['pointermove', 'pointerdown', 'keydown', 'touchstart', 'wheel', 'scroll'] as const;

type Schedule = (run: () => void) => void;

const idle: Schedule = (run) => {
  if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
    window.requestIdleCallback(() => run(), { timeout: 1000 });
  } else {
    setTimeout(run, 50);
  }
};

let schedule: Schedule = idle;
let queue: (() => void)[] = [];
let warming = false;
let pumping = false;
let armed = false;

function pump() {
  if (pumping || !queue.length) return;
  pumping = true;
  schedule(() => {
    pumping = false;
    queue.shift()?.();
    pump();
  });
}

/** Queue a section to be built during warm-up, in page order. Returns a function that drops it. */
export function queueSectionWarmup(load: () => void) {
  queue.push(load);
  if (warming) pump();
  return () => {
    queue = queue.filter((fn) => fn !== load);
  };
}

/** Begin building queued sections (idempotent). */
export function startSectionWarmup() {
  if (warming) return;
  warming = true;
  pump();
}

/** Start the warm-up on the first interaction or after WARMUP_DELAY_MS past load (idempotent, browser only). */
export function armSectionWarmup() {
  if (armed || typeof window === 'undefined') return;
  armed = true;
  const start = () => {
    WARMUP_EVENTS.forEach((type) => window.removeEventListener(type, start));
    startSectionWarmup();
  };
  WARMUP_EVENTS.forEach((type) => window.addEventListener(type, start, { passive: true, once: true }));
  const afterLoad = () => window.setTimeout(start, WARMUP_DELAY_MS);
  if (document.readyState === 'complete') afterLoad();
  else window.addEventListener('load', afterLoad, { once: true });
}

/** Test hook: swap the idle scheduler and reset warm-up state. */
export function resetSectionWarmupForTests(next: Schedule = idle) {
  schedule = next;
  queue = [];
  warming = false;
  pumping = false;
  armed = false;
}
