import { useEffect } from 'react';
import { About } from '@/components/sections/About';

export function AboutPage() {
  useEffect(() => {
    document.title = 'About — Aark Academy';
  }, []);

  return (
    <div className="pt-16 lg:pt-8">
      <About headingLevel="h1" />
    </div>
  );
}
