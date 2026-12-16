import { CtaBand } from '@/components/ui/CtaBand';
import { whatsappHref } from '@/data/contact';
import { useEffect } from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { PageHero } from '@/components/pages/PageHero';
import { InquiryForm } from '@/components/contact/InquiryForm';
import { PHONE_DISPLAY } from '@/data/contact';

const details = [
  { icon: Mail, label: 'Email', value: 'info@aarkacademy.edu.pk' },
  { icon: Phone, label: 'Phone', value: PHONE_DISPLAY },
  { icon: MapPin, label: 'Where', value: 'Online-first · Serving Pakistan' },
];

export function ContactPage() {
  useEffect(() => {
    document.title = 'Contact — Aark Academy';
  }, []);

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title={
          <>
            Ask Aark{' '}
            <span className="accent-serif text-crimson">directly.</span>
          </>
        }
        lede="Admissions and programme questions come through this form. The phone number on the site is a placeholder until Aark publishes the live line."
      />
      <div className="container-x grid grid-cols-1 gap-12 pb-28 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <ul className="border-t border-charcoal-900/10 dark:border-white/10">
            {details.map(({ icon: Icon, label, value }) => (
              <li key={label} className="flex gap-4 border-b border-charcoal-900/10 py-5 dark:border-white/10">
                <Icon className="mt-0.5 h-4 w-4 text-crimson" strokeWidth={1.75} />
                <span>
                  <span className="label-caps text-charcoal-600 dark:text-charcoal-400">{label}</span>
                  <span className="mt-1 block text-[0.9375rem] text-charcoal-800 dark:text-charcoal-100">{value}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-8">
          <InquiryForm />
        </div>
      </div>
      <CtaBand
        className="pb-24 pt-20 sm:pb-28 sm:pt-24"
        eyebrow="Admissions · WhatsApp"
        headline="Prefer to chat? Message us"
        accent="on WhatsApp."
        body="Send your level and subjects, and admissions will reply with batch timings and fees."
        primary={{ label: 'WhatsApp us', href: whatsappHref('Hi Aark, I want to know about classes and fees.'), external: true }}
        secondary={{ label: 'Browse courses', href: '/courses' }}
      />
    </>
  );
}
