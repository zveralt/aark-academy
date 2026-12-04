import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { injectSpeedInsights } from '@vercel/speed-insights';
import App from './App.tsx';
import { setHydrating } from './lib/hydration';
import { pageFor, preloadPage } from './routes';
import './index.css';

// Pause every CSS loop while the tab is hidden.
document.addEventListener('visibilitychange', () => document.documentElement.classList.toggle('tab-hidden', document.hidden));

const container = document.getElementById('root')!;
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// Pages listed in src/entry-server.tsx are written to dist at build time (scripts/prerender.mjs) and hydrated here.
// Other routes, and prerendered pages opened with a ?query (except "/"), get the empty shell and render on the client.
const { pathname, search } = window.location;
const prerenderedHere =
  container.dataset.prerendered === pathname && (pathname === '/' || !search) && container.firstElementChild;

if (prerenderedHere) {
  setHydrating(true);
  // The page's chunk must be in memory before hydrating, or React would render the Suspense fallback.
  const page = pageFor(pathname);
  const hydrate = () => hydrateRoot(container, app);
  if (page) page.preload().then(hydrate, hydrate);
  else hydrate();
} else {
  container.textContent = '';
  createRoot(container).render(app);
}

// Load a page's code when a link to it is pointed at, focused or touched, so the click renders at once.
const onIntent = (event: Event) => {
  const link = (event.target as Element | null)?.closest?.('a[href^="/"]');
  if (link) preloadPage(new URL((link as HTMLAnchorElement).href).pathname);
};
for (const type of ['pointerover', 'focusin', 'touchstart']) document.addEventListener(type, onIntent, { passive: true });

// Then, once the page is idle, the most visited pages (skipped on Save-Data).
const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
if (!saveData) {
  const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 2000));
  window.addEventListener('load', () => window.setTimeout(() => idle(() => ['/courses', '/faculty', '/past-papers'].forEach(preloadPage)), 3000), { once: true });
}

// Real-visitor Core Web Vitals (Vercel Speed Insights; enable it in the Vercel dashboard). Loaded after the page.
window.addEventListener('load', () => injectSpeedInsights(), { once: true });
