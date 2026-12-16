import type { ReactNode } from 'react';

type FilterChipRowProps = {
  children: ReactNode;
  className?: string;
  /** Accessible name for the chip group. */
  'aria-label'?: string;
};

/**
 * Compact filter strip: horizontal scroll on narrow screens, wrapping from sm+.
 * Prevents tall chip stacks without changing filter logic.
 */
export function FilterChipRow({
  children,
  className = '',
  'aria-label': ariaLabel,
}: FilterChipRowProps) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`-mx-1 min-w-0 ${className}`}
    >
      <div className="flex gap-2 overflow-x-auto overscroll-x-contain px-1 pb-0.5 touch-pan-x snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] sm:flex-wrap sm:overflow-visible sm:snap-none sm:pb-0 [&::-webkit-scrollbar]:hidden">
        {children}
      </div>
    </div>
  );
}

export const filterChipBase =
  'hover-red inline-flex h-11 shrink-0 snap-start items-center whitespace-nowrap rounded-full px-3.5 text-[0.8125rem] font-medium transition-[transform,border-color,background-color,background-image,color,box-shadow] duration-300 ease-premium';

