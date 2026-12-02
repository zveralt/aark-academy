import { ChevronDown } from 'lucide-react';
import type { SelectHTMLAttributes } from 'react';

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  hint?: string;
  requiredMark?: boolean;
};

const controlClass =
  'h-12 w-full appearance-none rounded-xl border border-white/12 bg-charcoal-900 pl-4 pr-11 text-[0.9375rem] leading-none text-white outline-none transition-[border-color,box-shadow] duration-300 focus-visible:border-crimson/50 focus-visible:ring-2 focus-visible:ring-crimson/20 disabled:opacity-60';

/**
 * Label + native select with a flex-aligned chevron (consistent across the site).
 */
export function SelectField({
  label,
  hint,
  requiredMark,
  className = '',
  id,
  children,
  ...props
}: SelectFieldProps) {
  const selectId = id || props.name;
  return (
    <label className={`block text-[0.875rem] font-medium text-white ${className}`} htmlFor={selectId}>
      <span className="inline-flex items-center gap-1">
        {label}
        {requiredMark ? <span className="text-crimson" aria-hidden>*</span> : null}
        {hint ? <span className="font-normal text-white/45">({hint})</span> : null}
      </span>
      <span className="relative mt-2 block">
        <select id={selectId} className={controlClass} {...props}>
          {children}
        </select>
        <span className="pointer-events-none absolute inset-y-0 right-0 flex w-11 items-center justify-center text-white/55" aria-hidden>
          <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-300" />
        </span>
      </span>
    </label>
  );
}

export function LightSelectField({
  label,
  hint,
  requiredMark,
  className = '',
  id,
  children,
  ...props
}: SelectFieldProps) {
  const selectId = id || props.name;
  return (
    <label className={`block text-[0.875rem] font-medium text-charcoal-900 dark:text-white ${className}`} htmlFor={selectId}>
      <span className="inline-flex items-center gap-1">
        {label}
        {requiredMark ? <span className="text-crimson" aria-hidden>*</span> : null}
        {hint ? <span className="font-normal text-charcoal-600 dark:text-charcoal-400">({hint})</span> : null}
      </span>
      <span className="relative mt-2 block">
        <select
          id={selectId}
          className="h-12 w-full appearance-none rounded-xl border border-charcoal-900/15 bg-white pl-4 pr-11 text-[0.9375rem] leading-none text-charcoal-900 outline-none transition-[border-color,box-shadow] duration-300 focus-visible:border-crimson/50 focus-visible:ring-2 focus-visible:ring-crimson/15 disabled:opacity-60 dark:border-white/15 dark:bg-charcoal-900 dark:text-white"
          {...props}
        >
          {children}
        </select>
        <span
          className="pointer-events-none absolute inset-y-0 right-0 flex w-11 items-center justify-center text-charcoal-400 dark:text-white/55"
          aria-hidden
        >
          <ChevronDown className="h-4 w-4 shrink-0" />
        </span>
      </span>
    </label>
  );
}
