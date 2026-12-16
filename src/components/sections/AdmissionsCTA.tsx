import { CtaBand } from '@/components/ui/CtaBand';
import { whatsappHref } from '@/data/contact';

export function AdmissionsCTA() {
  return (
    <CtaBand
      id="admissions"
      className="pb-24 pt-8 sm:pb-28 lg:pb-36"
      eyebrow="Admissions · O Level & A Level"
      headline="Your next chapter"
      accent="starts here."
      body="Tell us your level and subjects, and our admissions team will get back to you with batch timings and fees."
      secondary={{ label: 'Ask us on WhatsApp', href: whatsappHref('Hi Aark, I want to apply.'), external: true }}
    />
  );
}
