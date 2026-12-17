import { Suspense, useEffect, useRef } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { FloatingActions } from '@/components/FloatingActions';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/sections/Footer';
import { GridBackground } from '@/components/ui/GridBackground';
import { useTheme } from '@/hooks/useTheme';
import { HomePage } from '@/pages/HomePage';
import { loadAllSections } from '@/lib/lazySections';
import { setHydrating } from '@/lib/hydration';
import { pages } from '@/routes';

// Route-level code splitting: only the homepage ships in the entry chunk (pages: src/routes.tsx).
const { about: AboutPage, courses: CoursesPage, course: CoursePage, faculty: FacultyPage, contact: ContactPage, aiTutor: AiTutorPage, studentPortal: StudentPortalPage, pastPapers: PastPapersPage, notFound: NotFoundPage } = pages;

function ScrollManager() {
  const { pathname, hash } = useLocation();
  const prevPath = useRef(pathname);

  useEffect(() => {
    if (hash) {
      // Lazy homepage sections must exist (and settle their height) before the anchor scroll.
      loadAllSections();
      let tries = 0;
      let timer = 0;
      const go = () => {
        const target = document.getElementById(hash.slice(1));
        if (target && !document.querySelector('[data-lazy-pending]')) return target.scrollIntoView({ behavior: 'smooth' });
        if (++tries < 80) timer = window.setTimeout(go, 50);
        else if (target) target.scrollIntoView({ behavior: 'smooth' });
        else window.scrollTo(0, 0);
      };
      go();
      return () => window.clearTimeout(timer);
    }
    // Opening or closing a teacher profile (/faculty/teacher/<slug>) keeps the list's scroll position.
    const isTeacher = (path: string) => path.startsWith('/faculty/teacher/');
    const keep = isTeacher(pathname) || isTeacher(prevPath.current);
    prevPath.current = pathname;
    if (!keep) window.scrollTo(0, 0);
  }, [pathname, hash]);

  useEffect(() => {
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = new URL(pathname, canonical.href).href;
  }, [pathname]);

  return null;
}

export default function App() {
  const { theme, toggleTheme } = useTheme();

  useEffect(() => setHydrating(false), []);

  return (
    <div className="relative min-h-screen bg-offwhite text-charcoal-700 transition-colors duration-300 dark:bg-charcoal-900 dark:text-charcoal-200">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-full focus:bg-crimson-600 focus:px-5 focus:text-white focus:outline-none focus:ring-2 focus:ring-white"
      >
        Skip to content
      </a>
      <GridBackground />
      <ScrollManager />
      <Navbar theme={theme} onToggleTheme={toggleTheme} />
      <main id="main" tabIndex={-1} className="relative z-10 outline-none">
        <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/:level/:subject" element={<CoursePage />} />
          <Route path="/courses/:slug" element={<Navigate to="/courses" replace />} />
          <Route path="/faculty" element={<FacultyPage />} />
          <Route path="/faculty/o-level" element={<FacultyPage />} />
          <Route path="/faculty/a-level" element={<FacultyPage />} />
          <Route path="/faculty/teacher/:slug" element={<FacultyPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/ai-tutor" element={<AiTutorPage />} />
          <Route path="/student-portal" element={<StudentPortalPage />} />
          <Route path="/past-papers" element={<PastPapersPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        </Suspense>
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
      <FloatingActions />
      <Analytics />
    </div>
  );
}
