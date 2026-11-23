import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/sections/Hero';
import { TrustIndicators } from '@/components/sections/TrustIndicators';
import { About } from '@/components/sections/About';
import { Pathways } from '@/components/sections/Pathways';
import { LearningEcosystem } from '@/components/sections/LearningEcosystem';
import { Faculty } from '@/components/sections/Faculty';
import { StudentJourney } from '@/components/sections/StudentJourney';
import { Testimonials } from '@/components/sections/Testimonials';
import { AdmissionsCTA } from '@/components/sections/AdmissionsCTA';
import { Footer } from '@/components/sections/Footer';
import { GridBackground } from '@/components/ui/GridBackground';
import { useTheme } from '@/hooks/useTheme';

export default function App() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="relative min-h-screen bg-offwhite text-charcoal-700 transition-colors duration-300 dark:bg-charcoal-900 dark:text-charcoal-200">
      <GridBackground />
      <Navbar theme={theme} onToggleTheme={toggleTheme} />
      <main className="relative z-10">
        <Hero />
        <TrustIndicators />
        <About />
        <Pathways />
        <LearningEcosystem />
        <Faculty />
        <StudentJourney />
        <Testimonials />
        <AdmissionsCTA />
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}
