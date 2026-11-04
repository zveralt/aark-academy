import { ArrowRight } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'outline';

type ButtonProps = {
  children: ReactNode;
  variant?: Variant;
  href?: string;
  icon?: ReactNode;
  className?: string;
} & ButtonHTMLAttributes<HTMLButtonElement>;

const base =
  'group inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold tracking-tight transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-crimson/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-charcoal-900 disabled:opacity-60';

const variants: Record<Variant, string> = {
  primary:
    'bg-crimson text-white shadow-sm hover:bg-crimson-600 hover:shadow-md hover:shadow-crimson/20 active:scale-[0.98]',
  secondary:
    'bg-charcoal-900 text-white hover:bg-charcoal-800 dark:bg-white dark:text-charcoal-900 dark:hover:bg-charcoal-100 active:scale-[0.98]',
  outline:
    'border border-charcoal-300 text-charcoal-700 hover:border-crimson hover:text-crimson dark:border-charcoal-600 dark:text-charcoal-200 dark:hover:border-crimson dark:hover:text-crimson-300 active:scale-[0.98]',
  ghost:
    'text-charcoal-700 hover:bg-charcoal-100 hover:text-charcoal-900 dark:text-charcoal-200 dark:hover:bg-charcoal-800 dark:hover:text-white',
};

export function Button({
  children,
  variant = 'primary',
  href,
  icon,
  className = '',
  ...props
}: ButtonProps) {
  const content = (
    <>
      <span>{children}</span>
      {icon ?? (
        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
      )}
    </>
  );
  const classes = `${base} ${variants[variant]} ${className}`;

  if (href) {
    return (
      <a href={href} className={classes}>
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
