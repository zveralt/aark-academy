import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Reveal } from '@/components/ui/Reveal';

export type CtaLink = { label: string; href: string; external?: boolean };

export type CtaBandProps = {
  /** Small uppercase text in the outlined pill. */
  eyebrow: string;
  /** Plain part of the headline. */
  headline: ReactNode;
  /** Italic serif phrase in Aark red that ends the headline. */
  accent: string;
  body?: ReactNode;
  /** Primary action. Defaults to Apply now → contact lead form. */
  primary?: CtaLink;
  secondary?: CtaLink;
  id?: string;
  /** Wrap in the page container (off when the parent already is one). */
  contained?: boolean;
  className?: string;
};

const APPLY_NOW: CtaLink = { label: 'Apply now', href: '/contact?topic=admissions' };

function CtaAnchor({ link, className, children }: { link: CtaLink; className: string; children: ReactNode }) {
  if (link.external || /^https?:/.test(link.href)) {
    return (
      <a href={link.href} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link to={link.href} className={className}>
      {children}
    </Link>
  );
}

/**
 * The one CTA band used across the site: a dark contrast block in light and dark mode.
 * CSS gradients + an inline SVG only (no images). Styles: `.cta-band*` in index.css.
 */
export function CtaBand({
  eyebrow,
  headline,
  accent,
  body,
  primary = APPLY_NOW,
  secondary,
  id,
  contained = true,
  className = '',
}: CtaBandProps) {
  const headingId = `${id ?? eyebrow.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-cta`;
  const band = (
    <Reveal className="cta-band relative isolate overflow-hidden rounded-[1.5rem] text-white">
      <svg aria-hidden className="cta-band-rings pointer-events-none absolute -z-10" viewBox="0 0 600 600" fill="none">
        <circle cx="300" cy="300" r="298" stroke="rgba(255,255,255,0.07)" />
        <circle cx="300" cy="300" r="212" stroke="rgba(237,41,71,0.28)" />
        <circle cx="300" cy="300" r="132" stroke="rgba(255,255,255,0.06)" />
      </svg>

      <div className="grid items-center gap-9 px-6 py-12 sm:px-12 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-16 lg:py-20">
        <div className="lg:col-span-8">
          <span className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-crimson" />
            <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-white/80">{eyebrow}</span>
          </span>
          <h2
            id={headingId}
            className="mt-7 max-w-3xl font-display text-[2.25rem] font-bold leading-[1.04] tracking-[-0.045em] text-white text-balance sm:text-5xl lg:text-[3.6rem]"
          >
            {headline}{' '}
            <span className="accent-serif text-crimson">{accent}</span>
          </h2>
          {body && <p className="mt-5 max-w-[60ch] text-[1rem] leading-relaxed text-white/65 sm:text-[1.0625rem]">{body}</p>}
        </div>

        <div className="flex flex-col items-stretch gap-4 lg:col-span-4 lg:items-center">
          <CtaAnchor link={primary} className="cta-band-btn group">
            <span className="relative">{primary.label}</span>
            <ArrowUpRight aria-hidden className="relative h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </CtaAnchor>
          {secondary && (
            <CtaAnchor
              link={secondary}
              className="group inline-flex min-h-11 items-center justify-center gap-1.5 text-[0.875rem] font-medium text-white/65 transition-colors duration-300 hover:text-white"
            >
              {secondary.label}
              <ArrowUpRight aria-hidden className="h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </CtaAnchor>
          )}
        </div>
      </div>
    </Reveal>
  );

  return (
    <section data-cta-band aria-labelledby={headingId} id={id} className={className}>
      {contained ? <div className="container-x">{band}</div> : band}
    </section>
  );
}
