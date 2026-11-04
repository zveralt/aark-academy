import { GraduationCap } from 'lucide-react';

type LogoProps = {
  className?: string;
  variant?: 'full' | 'mark';
};

export function Logo({ className = '', variant = 'full' }: LogoProps) {
  return (
    <a
      href="#home"
      className={`group flex items-center gap-2.5 ${className}`}
      aria-label="Aark Academy — home"
    >
      <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-crimson text-white shadow-sm transition-transform duration-300 group-hover:scale-105">
        <GraduationCap className="h-5 w-5" strokeWidth={2.25} />
        <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-crimson-300 ring-2 ring-white/80 dark:ring-charcoal-900/80" />
      </span>
      {variant === 'full' && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-lg font-extrabold tracking-tight text-charcoal-900 dark:text-white">
            Aark
          </span>
          <span className="font-display text-[0.625rem] font-semibold uppercase tracking-[0.28em] text-crimson">
            Academy
          </span>
        </span>
      )}
    </a>
  );
}
