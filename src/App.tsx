import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/sections/Hero';
import { TrustIndicators } from '@/components/sections/TrustIndicators';
import { About } from '@/components/sections/About';
import { Programs } from '@/components/sections/Programs';
import { WhyChooseAark } from '@/components/sections/WhyChooseAark';
import { Faculty } from '@/components/sections/Faculty';
import { HowItWorks } from '@/components/sections/HowItWorks';
import { Testimonials } from '@/components/sections/Testimonials';
import { AdmissionsCTA } from '@/components/sections/AdmissionsCTA';
import { Footer } from '@/components/sections/Footer';
import { useTheme } from '@/hooks/useTheme';

export default function App() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-offwhite text-charcoal-700 transition-colors duration-300 dark:bg-charcoal-900 dark:text-charcoal-200">
      <Navbar theme={theme} onToggleTheme={toggleTheme} />
      <main>
        <Hero />
        <TrustIndicators />
        <About />
        <Programs />
        <WhyChooseAark />
        <Faculty />
        <HowItWorks />
        <Testimonials />
        <AdmissionsCTA />
      </main>
      <Footer />
    </div>
  );
}
