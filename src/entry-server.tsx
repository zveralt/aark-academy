import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { courses } from './data/courses';
import { pageFor } from './routes';
import { teacherCountLabel } from './data/hero';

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

/**
 * Pages written to dist at build time. Titles must match each page's document.title.
 * Not listed (served the app.html shell): /ai-tutor, /student-portal, teacher profiles and unknown URLs.
 */
/** Homepage meta: no prices (fees live only in the Fees & timetable section). */
const HOME_TITLE = 'Aark Academy: Karachi’s top O & A Level teachers, live online';
const HOME_DESCRIPTION = `Live online O Level and A Level classes with Karachi’s top teachers: Sir Khurram Hussain, Zain Merchant, Saeed Surti and ${teacherCountLabel} Cambridge specialists.`;

export const prerenderRoutes: PrerenderRoute[] = [
  { path: '/', title: HOME_TITLE, description: HOME_DESCRIPTION },
  { path: '/about', title: 'About — Aark Academy', description: 'About Aark Academy: online Cambridge O Level, IGCSE and AS & A Level teaching for students across Pakistan.' },
  { path: '/courses', title: 'Courses — Aark Academy', description: 'Browse Aark Academy’s online Cambridge O Level and A Level courses by level and subject, with fees and teachers.' },
  { path: '/faculty', title: 'Faculty — Aark Academy', description: 'Meet Aark Academy’s Cambridge O Level, IGCSE and A Level teachers.' },
  { path: '/contact', title: 'Contact — Aark Academy', description: 'Contact Aark Academy about admissions, courses and fees, by form, email or WhatsApp.' },
  { path: '/past-papers', title: 'Past Paper Hub — Aark Academy', description: 'Cambridge O Level and A Level past papers, mark schemes and examiner reports, free to open and practise.' },
  { path: '/faculty/o-level', title: 'O Level Faculty — Aark Academy', description: 'Meet Aark Academy’s Cambridge O Level / IGCSE teachers.' },
  { path: '/faculty/a-level', title: 'A Level Faculty — Aark Academy', description: 'Meet Aark Academy’s Cambridge AS & A Level teachers.' },
  ...courses.map((course) => ({
    path: course.href,
    title: `${course.levelLabel} ${course.subject} — Aark Academy`,
    description: `Online ${course.levelTag} ${course.subject} with Aark Academy: fees, class times and teachers. Apply now.`,
  })),
];
