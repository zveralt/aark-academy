import { lazy, type ComponentType } from 'react';

type Page = ComponentType & { preload: () => Promise<unknown> };

/**
 * A code-split page that can also be loaded ahead of render.
 * Once `preload()` has resolved, the page renders synchronously (no Suspense). The build-time prerender and
 * hydration of a prerendered page both rely on that, so server and client render the same tree.
 */
function lazyPage(load: () => Promise<ComponentType>): Page {
  let Loaded: ComponentType | null = null;
  let pending: Promise<ComponentType> | null = null;
  const preload = () =>
    (pending ??= load().then((component) => (Loaded = component)).catch((err) => {
      pending = null; // allow a retry after a network error
      throw err;
    }));
  const Lazy = lazy(() => preload().then((component) => ({ default: component })));

  function PreloadablePage() {
    return Loaded ? <Loaded /> : <Lazy />;
  }
  PreloadablePage.preload = preload;
  return PreloadablePage;
}

export const pages = {
  about: lazyPage(() => import('@/pages/AboutPage').then((m) => m.AboutPage)),
  courses: lazyPage(() => import('@/pages/CoursesPage').then((m) => m.CoursesPage)),
  course: lazyPage(() => import('@/pages/CoursePage').then((m) => m.CoursePage)),
  faculty: lazyPage(() => import('@/pages/FacultyPage').then((m) => m.FacultyPage)),
  contact: lazyPage(() => import('@/pages/ContactPage').then((m) => m.ContactPage)),
  aiTutor: lazyPage(() => import('@/pages/AiTutorPage').then((m) => m.AiTutorPage)),
  studentPortal: lazyPage(() => import('@/pages/StudentPortalPage').then((m) => m.StudentPortalPage)),
  pastPapers: lazyPage(() => import('@/pages/PastPapersPage').then((m) => m.default)),
  notFound: lazyPage(() => import('@/pages/NotFoundPage').then((m) => m.NotFoundPage)),
};

/** The page component a pathname renders (undefined for "/", which is in the entry chunk). Mirrors <Routes> in App.tsx. */
export function pageFor(pathname: string): Page | undefined {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  if (path === '/') return undefined;
  if (path === '/about') return pages.about;
  if (path === '/courses') return pages.courses;
  if (/^\/courses\/(o-level|a-level)\/[^/]+$/.test(path)) return pages.course;
  if (/^\/courses\/[^/]+$/.test(path)) return pages.courses; // old links redirect to /courses
  if (/^\/faculty(\/(o-level|a-level)|\/teacher\/[^/]+)?$/.test(path)) return pages.faculty;
  if (path === '/contact') return pages.contact;
  if (path === '/ai-tutor') return pages.aiTutor;
  if (path === '/student-portal') return pages.studentPortal;
  if (path === '/past-papers') return pages.pastPapers;
  return pages.notFound;
}

/** Start downloading a page's code before it is needed. Errors are ignored: the real navigation retries. */
export function preloadPage(pathname: string) {
  pageFor(pathname)?.preload().catch(() => {});
}
