import { useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AdmissionsEnquiryModal } from '@/components/admissions/AdmissionsEnquiryModal';
import { AiTutorFab } from '@/components/AiTutorFab';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/sections/Footer';
import { GridBackground } from '@/components/ui/GridBackground';
import { useTheme } from '@/hooks/useTheme';
import { HomePage } from '@/pages/HomePage';
import { AboutPage } from '@/pages/AboutPage';
import { CoursesPage } from '@/pages/CoursesPage';
import { CoursePage } from '@/pages/CoursePage';
import { FacultyPage } from '@/pages/FacultyPage';
import { ContactPage } from '@/pages/ContactPage';
import { AiTutorPage } from '@/pages/AiTutorPage';
import { StudentPortalPage } from '@/pages/StudentPortalPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [admissionsOpen, setAdmissionsOpen] = useState(false);

  return (
    <div className="relative min-h-screen bg-offwhite text-charcoal-700 transition-colors duration-300 dark:bg-charcoal-900 dark:text-charcoal-200">
      <GridBackground />
      <ScrollManager />
      <Navbar theme={theme} onToggleTheme={toggleTheme} onApply={() => setAdmissionsOpen(true)} />
      <main className="relative z-10">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/:slug" element={<CoursePage />} />
          <Route path="/faculty" element={<FacultyPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/ai-tutor" element={<AiTutorPage />} />
          <Route path="/student-portal" element={<StudentPortalPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
      <AiTutorFab />
      <AdmissionsEnquiryModal open={admissionsOpen} onClose={() => setAdmissionsOpen(false)} />
    </div>
  );
}
