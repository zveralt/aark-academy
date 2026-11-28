import { Sparkles } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const HIDDEN_PATHS = new Set(['/ai-tutor', '/student-portal']);

export function AiTutorFab() {
  const { pathname } = useLocation();
  if (HIDDEN_PATHS.has(pathname)) return null;

  return (
    <div className="pointer-events-none fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-right))] z-50 sm:bottom-6 sm:right-6">
      <Link
        to="/ai-tutor"
        aria-label="Open AI Mathematics Tutor"
        title="AI Mathematics Tutor"
        className="pointer-events-auto group relative inline-flex h-12 items-center gap-2.5 rounded-full bg-azure-600 pl-3.5 pr-4 text-white shadow-[0_10px_28px_-10px_rgba(30,77,140,0.55)] outline-none transition-[transform,background-color,box-shadow] duration-300 ease-premium animate-fab-enter hover:-translate-y-0.5 hover:bg-azure-700 hover:shadow-[0_16px_36px_-12px_rgba(30,77,140,0.7)] focus-visible:ring-2 focus-visible:ring-azure-400 focus-visible:ring-offset-2 focus-visible:ring-offset-offwhite dark:focus-visible:ring-offset-charcoal-900 motion-safe:animate-fab-pulse sm:h-14 sm:gap-3 sm:pl-4 sm:pr-5"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 sm:h-9 sm:w-9">
          <Sparkles className="h-4 w-4 text-azure-100 transition-transform duration-300 group-hover:rotate-12 sm:h-[1.125rem] sm:w-[1.125rem]" aria-hidden />
        </span>
        <span className="hidden text-[0.8125rem] font-semibold tracking-[-0.01em] sm:inline">
          AI Mathematics Tutor
        </span>
        <span className="text-[0.75rem] font-semibold tracking-[-0.01em] sm:hidden">Tutor</span>
      </Link>
    </div>
  );
}
