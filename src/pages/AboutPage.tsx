import { CtaBand } from '@/components/ui/CtaBand';
import { useEffect } from 'react';
import { About } from '@/components/sections/About';

export function AboutPage() {
  useEffect(() => {
    document.title = 'About — Aark Academy';
  }, []);

  return (
    <div className="pt-16 lg:pt-8">
      <About headingLevel="h1" />
      <CtaBand
        className="pb-24 sm:pb-28"
        eyebrow="Study with Aark · O Level & A Level"
        headline="Start your Cambridge journey"
        accent="with Aark Academy."
        body="Live online classes with Karachi’s subject specialists, from anywhere in Pakistan."
        secondary={{ label: 'Meet the faculty', href: '/faculty' }}
      />
    </div>
  );
}
