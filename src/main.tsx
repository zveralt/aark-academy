import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import { setHydrating } from './lib/hydration';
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

// dist/index.html carries the build-time render of "/" (scripts/prerender.mjs); every other route gets the empty shell.
if (container.dataset.prerendered === window.location.pathname && container.firstElementChild) {
  setHydrating(true);
  hydrateRoot(container, app);
} else {
  container.textContent = '';
  createRoot(container).render(app);
}
