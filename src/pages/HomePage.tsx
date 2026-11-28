import { Hero } from '@/components/sections/Hero';
import { TrustIndicators } from '@/components/sections/TrustIndicators';
import { About } from '@/components/sections/About';
import { Pathways } from '@/components/sections/Pathways';
import { MayJune2027Campaign } from '@/components/sections/MayJune2027Campaign';
import { LearningEcosystem } from '@/components/sections/LearningEcosystem';
import { Faculty } from '@/components/sections/Faculty';
import { StudentJourney } from '@/components/sections/StudentJourney';
import { Testimonials } from '@/components/sections/Testimonials';
import { AiTutorBand } from '@/components/sections/AiTutorBand';
import { AdmissionsCTA } from '@/components/sections/AdmissionsCTA';

export function HomePage() {
  return (
    <>
      <Hero />
      <TrustIndicators />
      <About />
      <Pathways />
      <MayJune2027Campaign />
      <LearningEcosystem />
      <Faculty />
      <StudentJourney />
      <Testimonials />
      <AiTutorBand />
      <AdmissionsCTA />
    </>
  );
}
