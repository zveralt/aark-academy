import { CtaBand } from '@/components/ui/CtaBand';

export function MayJune2027Campaign() {
  return (
    <CtaBand
      id="mj2027"
      className="py-20 sm:py-24 lg:py-28"
      eyebrow="Cambridge examination session · May/June 2027"
      headline="Prepare for May/June 2027 with"
      accent="Aark Academy."
      body="Live online O Level and A Level classes with structured notes and past-paper practice. O Level courses also prepare students for IGCSE."
      secondary={{ label: 'Browse all courses', href: '/courses' }}
    />
  );
}
