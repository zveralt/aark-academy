import { Link } from 'react-router-dom';
import { ArrowUp, ArrowUpRight, Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Youtube } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { navLinks, programs } from '@/data/content';
import { LMS_LOGIN } from '@/data/lms';
import { PHONE_DISPLAY } from '@/data/contact';

const socials = [
  // TODO: add real profile URLs; icons with an empty href are not rendered.
  { icon: Facebook, label: 'Facebook', href: '' },
  { icon: Instagram, label: 'Instagram', href: '' },
  { icon: Linkedin, label: 'LinkedIn', href: '' },
  { icon: Youtube, label: 'YouTube', href: '' },
];

const contact = [
  { icon: Mail, label: 'info@aarkacademy.edu.pk' },
  { icon: Phone, label: PHONE_DISPLAY },
  { icon: MapPin, label: 'Online-first · Serving Pakistan' },
];

const linkCls =
  'link-underline tap-target text-[0.9375rem] text-charcoal-600 transition-colors duration-300 hover:text-charcoal-900 dark:text-charcoal-300 dark:hover:text-white';

function ColumnTitle({ children }: { children: string }) {
  return (
    <h4 className="label-caps text-charcoal-600 dark:text-charcoal-400">
      {children}
    </h4>
  );
}

export function Footer() {
  return (
    <footer
      id="contact"
      className="relative overflow-hidden bg-white text-charcoal-600 dark:bg-charcoal-950 dark:text-charcoal-300"
    >
      <div aria-hidden className="h-[2px] bg-crimson" />
      <div className="container-x pt-20 lg:pt-28">
        <div className="grid grid-cols-1 gap-12 border-b border-charcoal-900/10 pb-16 dark:border-white/10 lg:grid-cols-12 lg:gap-10 lg:pb-20">
          <div className="lg:col-span-7">
            <Logo className="h-16 sm:h-20" />
            <p className="mt-10 max-w-2xl font-display text-3xl font-semibold leading-[1.15] tracking-[-0.03em] text-charcoal-900 text-balance dark:text-white sm:text-[2.75rem]">
              Accessible, engaging and high-quality education —{' '}
              <span className="accent-serif text-crimson dark:text-crimson-400">for every student</span>{' '}
              in Pakistan.
            </p>
          </div>
          <div className="flex flex-col justify-end gap-6 lg:col-span-5 lg:items-end">
            <Link
              to="/contact?topic=admissions"
              className="group inline-flex items-center gap-4 font-display text-xl font-semibold tracking-tight text-charcoal-900 dark:text-white"
            >
              <span className="link-underline">Begin your application</span>
              <span className="grid h-12 w-12 place-items-center rounded-full bg-crimson text-white transition-transform duration-500 ease-premium group-hover:rotate-45">
                <ArrowUpRight className="h-5 w-5" />
              </span>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-12 py-16 md:grid-cols-4 lg:py-20">
          <div>
            <ColumnTitle>Navigate</ColumnTitle>
            <ul className="mt-6 space-y-4">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link to={link.href} className={linkCls}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <ColumnTitle>Programs</ColumnTitle>
            <ul className="mt-6 space-y-4">
              {programs.map((p) => (
                <li key={p.title}>
                  <Link to={p.href} className={linkCls}>
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 md:col-span-1">
            <ColumnTitle>Contact</ColumnTitle>
            <ul className="mt-6 space-y-3.5">
              {contact.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-3 text-[0.9375rem] text-charcoal-600 dark:text-charcoal-300">
                  <Icon className="h-4 w-4 shrink-0 text-crimson dark:text-crimson-400" strokeWidth={1.75} />
                  {label}
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 md:col-span-1">
            <ColumnTitle>Connect</ColumnTitle>
            <div className="mt-6 flex gap-2.5">
              {socials.filter((s) => s.href).map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="grid h-11 w-11 place-items-center rounded-full border border-charcoal-900/15 text-charcoal-600 transition-all duration-300 hover:-translate-y-0.5 hover:border-crimson hover:bg-crimson hover:text-white dark:border-white/15 dark:text-charcoal-300"
                >
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                </a>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-4">
              <a href={LMS_LOGIN} className={`${linkCls} font-semibold text-charcoal-900 dark:text-white`}>
                Log in to Learn360
              </a>
              <Link to="/ai-tutor" className={`${linkCls} font-semibold text-charcoal-900 dark:text-white`}>
                AI Tutor
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div
        aria-hidden
        className="footer-watermark pointer-events-none select-none overflow-hidden whitespace-nowrap text-center font-display text-[22vw] font-extrabold leading-[0.78] tracking-[-0.06em] text-charcoal-900/[0.04] dark:text-white/[0.04]"
      />

      <div className="container-x flex flex-col items-start justify-between gap-4 border-t border-charcoal-900/10 py-8 caption text-charcoal-500 dark:border-white/10 dark:text-charcoal-400 sm:flex-row sm:items-center">
        <p suppressHydrationWarning>© {new Date().getFullYear()} Aark Academy. All rights reserved.</p>
        <p>Education Without Boundaries · Crafted for students across Pakistan.</p>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="group -my-2 inline-flex min-h-11 items-center gap-2 font-semibold text-charcoal-600 transition-colors hover:text-charcoal-900 dark:text-charcoal-300 dark:hover:text-white"
        >
          Back to top
          <ArrowUp className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5" />
        </button>
      </div>
    </footer>
  );
}
