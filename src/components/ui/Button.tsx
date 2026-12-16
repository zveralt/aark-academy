import { ArrowUpRight } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';

type Variant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'inverse';

type ButtonProps = {
  children: ReactNode;
  variant?: Variant;
  href?: string;
  icon?: ReactNode;
  className?: string;
  /** For external links (href not starting with "/"). */
  target?: string;
  rel?: string;
} & ButtonHTMLAttributes<HTMLButtonElement>;

const base =
  'group relative inline-flex h-12 shrink-0 items-center whitespace-nowrap justify-center gap-2.5 overflow-hidden rounded-full pl-6 pr-5 text-[0.875rem] font-medium tracking-[-0.003em] transition-[background-color,border-color,color,box-shadow,transform] duration-500 ease-premium active:scale-[0.98] disabled:opacity-60';

const variants: Record<Variant, string> = {
  primary:
    'bg-crimson-600 text-white shadow-[0_1px_0_rgba(255,255,255,0.2)_inset,0_10px_30px_-12px_rgba(237,41,71,0.6)] hover:bg-crimson-700 hover:shadow-[0_1px_0_rgba(255,255,255,0.2)_inset,0_16px_40px_-14px_rgba(237,41,71,0.75)]',
  secondary:
    'bg-charcoal-900 text-white hover:bg-charcoal-700 dark:bg-white dark:text-charcoal-900 dark:hover:bg-charcoal-100',
  outline:
    'border border-charcoal-900/15 text-charcoal-900 hover:border-charcoal-900/40 hover:bg-charcoal-900/[0.03] dark:border-white/15 dark:text-white dark:hover:border-white/40 dark:hover:bg-white/[0.04]',
  inverse:
    'border border-white/20 text-white hover:border-white/50 hover:bg-white/[0.06]',
  ghost:
    'px-0 pl-0 pr-0 text-charcoal-900 hover:text-crimson dark:text-white dark:hover:text-crimson-300',
};

export function Button({
  children,
  variant = 'primary',
  href,
  icon,
  className = '',
  target,
  rel,
  ...props
}: ButtonProps) {
  const content = (
    <>
      <span>{children}</span>
      {icon ?? (
        <ArrowUpRight className="h-4 w-4 transition-transform duration-500 ease-premium group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      )}
    </>
  );
  const classes = `${base} ${variants[variant]} ${className}`;

  if (href) {
    if (href.startsWith('/')) {
      const hashIndex = href.indexOf('#');
      const beforeHash = hashIndex === -1 ? href : href.slice(0, hashIndex);
      const searchIndex = beforeHash.indexOf('?');
      const to = hashIndex === -1
        ? href
        : {
            pathname: (searchIndex === -1 ? beforeHash : beforeHash.slice(0, searchIndex)) || '/',
            search: searchIndex === -1 ? '' : beforeHash.slice(searchIndex),
            hash: href.slice(hashIndex),
          };
      return (
        <Link to={to} className={classes}>
          {content}
        </Link>
      );
    }
    return (
      <a href={href} className={classes} target={target} rel={rel}>
        {content}
      </a>
    );
  }
  return (
    <button className={classes} {...props}>
      {content}
    </button>
  );
}
