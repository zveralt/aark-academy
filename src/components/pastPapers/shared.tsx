import type { ReactNode } from 'react';
import { isLinked } from '@/lib/pastPapers';

export const focusRing =
  'outline-none focus-visible:ring-2 focus-visible:ring-crimson focus-visible:ring-offset-2 focus-visible:ring-offset-offwhite dark:focus-visible:ring-offset-charcoal-900';

export const pill =
  'inline-flex items-center gap-1 rounded-full border border-charcoal-900/10 bg-charcoal-900/[0.04] px-2.5 py-1 text-[0.8125rem] font-medium text-charcoal-700 dark:border-white/10 dark:bg-white/[0.06] dark:text-charcoal-200';

type FileLinkProps = {
  url?: string;
  /** Accessible name, e.g. "Mark scheme for 9709/32". */
  label: string;
  className: string;
  children: ReactNode;
  download?: boolean;
  /** When set, clicking opens the in-page viewer instead of a new tab. */
  onOpen?: () => void;
};

/** Opens a paper file in a new tab, or renders a disabled button while the file isn't linked yet. */
export function FileLink({ url, label, className, children, download, onOpen }: FileLinkProps) {
  if (isLinked(url) && onOpen) {
    return (
      <button type="button" onClick={onOpen} aria-haspopup="dialog" aria-label={label} title={label} className={className}>
        {children}
      </button>
    );
  }
  if (isLinked(url)) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" download={download || undefined} aria-label={`${label} (opens in a new tab)`} title={label} className={className}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" disabled aria-label={`${label} — not available yet`} title="Not available yet" className={`${className} cursor-not-allowed opacity-45`}>
      {children}
    </button>
  );
}
