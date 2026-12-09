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
