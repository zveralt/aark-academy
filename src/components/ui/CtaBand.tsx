import type { CSSProperties, ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Reveal } from '@/components/ui/Reveal';
import { whatsappHref } from '@/data/contact';

export type CtaLink = { label: string; href: string; external?: boolean };

export type CtaBandProps = {
  /** Small uppercase text in the red outlined pill. */
  eyebrow: string;
  /** Headline, set in condensed uppercase. */
  headline: string;
  /** The ONE word (or phrase) of the headline shown in Aark red. */
  accent: string;
  body?: ReactNode;
  /** Primary action. Defaults to Apply now → contact lead form. */
  primary?: CtaLink;
  /** Quiet link under the button. Defaults to Ask us on WhatsApp; pass null to hide. */
  secondary?: CtaLink | null;
  id?: string;
  /** Wrap in the page container (off when the parent already is one). */
  contained?: boolean;
  className?: string;
};

const APPLY_NOW: CtaLink = { label: 'Apply now', href: '/contact?topic=admissions' };
const ASK_WHATSAPP: CtaLink = { label: 'Ask us on WhatsApp', href: whatsappHref('Hi Aark, I want to know about admissions.'), external: true };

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

/** Headline with the accent word in red (first match, case-insensitive). */
function Accented({ text, accent }: { text: string; accent: string }) {
  const i = text.toLowerCase().indexOf(accent.toLowerCase());
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <span className="text-crimson-600 dark:text-crimson">{text.slice(i, i + accent.length)}</span>
      {text.slice(i + accent.length)}
    </>
  );
}

/**
 * The one CTA band used across the site: warm white with a red blush in light mode, near-black with a
 * red glow in dark mode. The headline is sized from its length and the room it has (`--chars`), and on
 * desktop the button shares the headline's row. CSS gradients only. Styles: `.cta-band*` in index.css.
 */
export function CtaBand({
  eyebrow,
  headline,
  accent,
  body,
  primary = APPLY_NOW,
  secondary = ASK_WHATSAPP,
  id,
  contained = true,
  className = '',
}: CtaBandProps) {
  const headingId = `${id ?? eyebrow.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-cta`;
  const band = (
    <Reveal className="cta-band relative isolate overflow-hidden rounded-[1.5rem] text-charcoal-900 dark:text-white">
      <div className="px-6 py-9 sm:px-12 sm:py-12 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-x-12 lg:px-16 lg:py-14">
        <div className="mb-5 lg:col-span-2">
          <span className="inline-flex items-center gap-2.5 rounded-full border border-crimson/35 bg-white/60 px-3 py-1 dark:border-crimson/45 dark:bg-transparent">
            <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-crimson shadow-[0_0_10px_rgba(237,41,71,0.8)]" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-crimson-700 dark:text-crimson max-[380px]:tracking-[0.08em]">{eyebrow}</span>
          </span>
        </div>

        <div className="cta-band-fit lg:col-start-1 lg:row-start-2 lg:self-center">
          <h2 id={headingId} className="cta-band-title font-condensed uppercase" style={{ '--chars': headline.length } as CSSProperties}>
            <Accented text={headline} accent={accent} />
          </h2>
        </div>

        {body && (
          <p className="mt-4 max-w-[55ch] text-[0.9375rem] leading-relaxed text-charcoal-600 [text-wrap:pretty] dark:text-white/60 sm:text-[1rem] lg:col-start-1 lg:row-start-3">
            {body}
          </p>
        )}

        {/* Stacked on phones, side by side on tablets; on desktop each sits in its own grid row. */}
        <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-7 lg:contents">
          <CtaAnchor link={primary} className="cta-band-btn group lg:col-start-2 lg:row-start-2 lg:self-center">
            {primary.label}
            <ArrowUpRight aria-hidden className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </CtaAnchor>
          {secondary && (
            <CtaAnchor
              link={secondary}
              className="group inline-flex min-h-11 items-center justify-center gap-1.5 text-[0.8125rem] font-medium text-charcoal-600 transition-colors duration-300 hover:text-crimson-700 dark:text-white/60 dark:hover:text-white lg:col-start-2 lg:row-start-3 lg:mt-2 lg:self-start"
            >
              {secondary.label}
              <ArrowUpRight aria-hidden className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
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
