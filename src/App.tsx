import { lazy, Suspense, useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AiTutorFab } from '@/components/AiTutorFab';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/sections/Footer';
import { GridBackground } from '@/components/ui/GridBackground';
import { useTheme } from '@/hooks/useTheme';
import { HomePage } from '@/pages/HomePage';
import { loadAllSections } from '@/lib/lazySections';
import { setHydrating } from '@/lib/hydration';

// Route-level code splitting: only the homepage ships in the entry chunk.
const AboutPage = lazy(() => import('@/pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const CoursesPage = lazy(() => import('@/pages/CoursesPage').then((m) => ({ default: m.CoursesPage })));
const CoursePage = lazy(() => import('@/pages/CoursePage').then((m) => ({ default: m.CoursePage })));
const FacultyPage = lazy(() => import('@/pages/FacultyPage').then((m) => ({ default: m.FacultyPage })));
const ContactPage = lazy(() => import('@/pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const AiTutorPage = lazy(() => import('@/pages/AiTutorPage').then((m) => ({ default: m.AiTutorPage })));
const StudentPortalPage = lazy(() => import('@/pages/StudentPortalPage').then((m) => ({ default: m.StudentPortalPage })));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));
const PastPapersPage = lazy(() => import('@/pages/PastPapersPage'));
const AdmissionsEnquiryModal = lazy(() =>
  import('@/components/admissions/AdmissionsEnquiryModal').then((m) => ({ default: m.AdmissionsEnquiryModal })),
);

function ScrollManager() {
  const { pathname, hash } = useLocation();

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
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  useEffect(() => {
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = new URL(pathname, canonical.href).href;
  }, [pathname]);

  return null;
}

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [admissionsOpen, setAdmissionsOpen] = useState(false);
  const [admissionsLoaded, setAdmissionsLoaded] = useState(false);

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
      <Navbar theme={theme} onToggleTheme={toggleTheme} onApply={() => {
          setAdmissionsLoaded(true);
          setAdmissionsOpen(true);
        }} />
      <main id="main" tabIndex={-1} className="relative z-10 outline-none">
        <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/:slug" element={<CoursePage />} />
          <Route path="/faculty" element={<FacultyPage />} />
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
      <AiTutorFab />
      {admissionsLoaded && (
        <Suspense fallback={null}>
          <AdmissionsEnquiryModal open={admissionsOpen} onClose={() => setAdmissionsOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}
