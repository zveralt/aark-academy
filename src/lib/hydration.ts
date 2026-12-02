/**
 * True only while React is hydrating the build-time prerendered homepage (see main.tsx / scripts/prerender.mjs).
 * Components whose first render would otherwise read browser-only state (localStorage, matchMedia) render the
 * server value while this is true and sync in an effect, so the first client render matches the HTML.
 */
let hydrating = false;

export const isHydrating = () => hydrating;
export const setHydrating = (value: boolean) => {
  hydrating = value;
};
