import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { programs } from './data/content';
import { pageFor } from './routes';

/** Build-time prerender entry (scripts/prerender.mjs). Must match the client tree in main.tsx. */
export async function render(url: string) {
  // Load the page's chunk first so it renders for real instead of as the Suspense fallback.
  await pageFor(url)?.preload();
  return renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
  );
}

export type PrerenderRoute = { path: string; title: string; description: string };

const SITE_DESCRIPTION =
  'Online Cambridge O Level, IGCSE and AS & A Level programmes across subjects for students in Pakistan.';

/**
 * Pages written to dist at build time. Titles must match each page's document.title.
 * Not listed (served the app.html shell): /ai-tutor, /student-portal, Learn360 course pages and unknown URLs.
 */
export const prerenderRoutes: PrerenderRoute[] = [
  { path: '/', title: 'Aark Academy — Education Without Boundaries', description: SITE_DESCRIPTION },
  { path: '/about', title: 'About — Aark Academy', description: 'About Aark Academy: online Cambridge O Level, IGCSE and AS & A Level teaching for students across Pakistan.' },
  { path: '/courses', title: 'Courses — Aark Academy', description: 'Browse Aark Academy’s online Cambridge O Level, IGCSE and AS & A Level courses by level and subject.' },
  { path: '/faculty', title: 'Faculty — Aark Academy', description: 'Meet Aark Academy’s Cambridge O Level, IGCSE and A Level teachers.' },
  { path: '/contact', title: 'Contact — Aark Academy', description: 'Contact Aark Academy about admissions, courses and fees, by form, email or WhatsApp.' },
  { path: '/past-papers', title: 'Past Paper Hub — Aark Academy', description: 'Cambridge O Level and A Level past papers, mark schemes and examiner reports, free to open and practise.' },
  ...programs.map((program) => ({
    path: `/courses/${program.slug}`,
    title: `${program.title} — Aark Academy`,
    description: program.description,
  })),
];
