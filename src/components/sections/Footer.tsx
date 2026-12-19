import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { LMS_LOGIN } from '@/data/lms';
import { PHONE_DISPLAY, WHATSAPP_NUMBER } from '@/data/contact';

const EMAIL = 'info@aarkacademy.edu.pk';

const contact = [
  { icon: MapPin, label: 'Karachi · Live online across Pakistan' },
  { icon: Phone, label: PHONE_DISPLAY, href: `tel:+${WHATSAPP_NUMBER}` },
  { icon: Mail, label: EMAIL, href: `mailto:${EMAIL}` },
];

type FooterLink = { label: string; href: string; external?: boolean };

const columns: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Academics',
    links: [
      { label: 'O Level', href: '/courses?level=o-level' },
      { label: 'A Level', href: '/courses?level=a-level' },
      { label: 'Faculty', href: '/faculty' },
      { label: 'Timetable', href: '/#fees' },
    ],
  },
  {
    title: 'Admissions',
    links: [
      { label: 'Apply now', href: '/contact?topic=admissions' },
      { label: 'Fees', href: '/#fees' },
      { label: 'Pathway finder', href: '/#find-your-pathway' },
      { label: 'Contact', href: '/contact' },
    ],
  },
  {
    title: 'Students',
    links: [
      { label: 'Aark Portal', href: LMS_LOGIN, external: true },
      { label: 'AI Tutor', href: '/ai-tutor' },
      { label: 'Results', href: '/#results' },
      // TODO: point at a real FAQ page once one exists.
      { label: 'FAQ', href: '/contact' },
    ],
  },
];

const linkCls =
  'tap-target text-[0.9375rem] text-charcoal-500 transition-colors duration-300 ease-[cubic-bezier(.16,1,.3,1)] hover:text-charcoal-900 dark:text-charcoal-400 dark:hover:text-white';

function ColumnTitle({ children }: { children: string }) {
  return <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-crimson">{children}</h4>;
}

/** Newsletter sign-up: saved as a general inquiry (same store as the contact form). */
function StayInTheLoop() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'invalid' | 'sending' | 'done' | 'error'>('idle');

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (state === 'sending') return;
    // Our own message instead of the browser's validation bubble (noValidate on the form).
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setState('invalid');
      document.getElementById('footer-email')?.focus();
      return;
    }
    setState('sending');
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Newsletter sign-up',
          email,
          topic: 'general',
          message: 'Please add this email to Aark Academy updates (footer sign-up).',
        }),
      });
      setState(res.ok ? 'done' : 'error');
      if (res.ok) setEmail('');
    } catch {
      setState('error');
    }
  }

  return (
    <div>
      <ColumnTitle>Stay in the loop</ColumnTitle>
      <p className="mt-6 text-[0.9375rem] leading-relaxed text-charcoal-500 dark:text-charcoal-400">
        Batch dates, results and exam tips. No spam.
      </p>
      <form noValidate onSubmit={submit} className="pill-field mt-5 flex items-center gap-1 rounded-full border border-charcoal-900/15 bg-white/70 p-1 pl-5 dark:border-white/15 dark:bg-white/[0.04]">
        <label htmlFor="footer-email" className="sr-only">
          Email address
        </label>
        <input
          id="footer-email"
          type="email"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state === 'invalid') setState('idle');
          }}
          aria-invalid={state === 'invalid' || undefined}
          aria-describedby="footer-email-status"
          placeholder="Your email"
          autoComplete="email"
          className="min-w-0 flex-1 text-[0.9375rem] text-charcoal-900 placeholder:text-charcoal-400 dark:text-white"
        />
        <button
          type="submit"
          aria-label="Subscribe"
          disabled={state === 'sending'}
          className="group grid h-11 w-11 shrink-0 place-items-center rounded-full bg-crimson text-white shadow-[0_8px_22px_-8px_rgba(237,41,71,0.8)] transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(.16,1,.3,1)] hover:-translate-y-px hover:shadow-[0_12px_28px_-8px_rgba(237,41,71,0.95)] disabled:opacity-60"
        >
          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </button>
      </form>
      <p id="footer-email-status" aria-live="polite" className="mt-2.5 min-h-[1.25rem] text-[0.8125rem] text-charcoal-500 dark:text-charcoal-400">
        {state === 'invalid' && 'Please enter a valid email address.'}
        {state === 'done' && 'Thanks, you’re on the list.'}
        {state === 'error' && 'That didn’t go through. Please try again or WhatsApp us.'}
      </p>
    </div>
  );
}

export function Footer() {
  return (
    <footer
      id="contact"
      className="footer-grid relative overflow-hidden bg-white text-charcoal-600 dark:bg-charcoal-950 dark:text-charcoal-300"
    >
      <div aria-hidden className="h-[2px] bg-crimson" />
      <div className="container-x pt-20 lg:pt-24">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 pb-16 md:grid-cols-3 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.45fr] lg:gap-x-10 lg:pb-20">
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            {/* Logo is itself a link: wrapping it in another one breaks hydration of the prerendered page. */}
            <Logo className="h-12" />
            <p className="mt-5 max-w-xs text-[0.9375rem] leading-relaxed text-charcoal-500 dark:text-charcoal-400">
              Karachi’s top O &amp; A Level teachers, live online.
            </p>
            <ul className="mt-7 space-y-3">
              {contact.map(({ icon: Icon, label, href }) => {
                const row = (
                  <>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-crimson/40 text-crimson">
                      <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </span>
                    {label}
                  </>
                );
                return (
                  <li key={label}>
                    {href ? (
                      <a href={href} className={`flex items-center gap-3 ${linkCls}`}>
                        {row}
                      </a>
                    ) : (
                      <span className="flex items-center gap-3 text-[0.9375rem] text-charcoal-500 dark:text-charcoal-400">{row}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <ColumnTitle>{col.title}</ColumnTitle>
              <ul className="mt-6 space-y-3.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    {link.external ? (
                      <a href={link.href} className={linkCls}>
                        {link.label}
                      </a>
                    ) : (
                      <Link to={link.href} className={linkCls}>
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <StayInTheLoop />
          </div>
        </div>
      </div>

      <div
        aria-hidden
        className="footer-watermark pointer-events-none select-none overflow-hidden whitespace-nowrap text-center font-display text-[22vw] font-extrabold leading-[0.78] tracking-[-0.06em] text-charcoal-900/[0.04] dark:text-white/[0.04]"
      />

      <div className="container-x flex flex-col items-start justify-between gap-4 border-t border-charcoal-900/10 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-8 caption text-charcoal-500 dark:border-white/10 dark:text-charcoal-400 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <p suppressHydrationWarning>© {new Date().getFullYear()} Aark Academy. All rights reserved.</p>
          <p>
            Developed by{' '}
            <a
              href="https://istiqeme.tech"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline-offset-2 transition-colors hover:text-charcoal-900 hover:underline dark:hover:text-white"
            >
              Istiqeme Technologies
            </a>
          </p>
        </div>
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
