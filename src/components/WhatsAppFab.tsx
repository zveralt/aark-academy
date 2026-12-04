import { whatsappHref } from '@/data/contact';

/** WhatsApp glyph (lucide has no brand icons). */
function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.48.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.04 21.5h-.01a9.4 9.4 0 0 1-4.8-1.32l-.34-.2-3.57.94.95-3.48-.22-.36a9.43 9.43 0 0 1-1.44-5.03C2.6 6.84 6.83 2.6 12.05 2.6c2.53 0 4.9.99 6.69 2.78a9.4 9.4 0 0 1 2.77 6.68c0 5.21-4.24 9.44-9.47 9.44m8.05-17.5A11.3 11.3 0 0 0 12.04.67C5.77.67.66 5.77.66 12.04c0 2 .52 3.96 1.52 5.69L.57 23.6l6.02-1.58a11.4 11.4 0 0 0 5.44 1.39h.01c6.27 0 11.38-5.1 11.38-11.38 0-3.04-1.18-5.9-3.33-8.04" />
    </svg>
  );
}

export function WhatsAppFab() {
  return (
    <a
      href={whatsappHref('Hi Aark, I have a question about admissions.')}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Aark on WhatsApp (opens in a new tab)"
      title="Chat on WhatsApp"
      className="pointer-events-auto group inline-flex h-12 w-12 items-center justify-center gap-2.5 rounded-full bg-[#25D366] text-white shadow-[0_10px_28px_-10px_rgba(18,140,76,0.6)] outline-none transition-[transform,background-color,box-shadow] duration-300 ease-premium animate-fab-enter hover:-translate-y-0.5 hover:bg-[#1ebe5b] hover:shadow-[0_16px_36px_-12px_rgba(18,140,76,0.75)] focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 focus-visible:ring-offset-offwhite dark:focus-visible:ring-offset-charcoal-900 sm:h-14 sm:w-auto sm:pl-4 sm:pr-5"
    >
      <WhatsAppIcon className="h-6 w-6 shrink-0 sm:h-[1.375rem] sm:w-[1.375rem]" />
      <span className="hidden text-[0.8125rem] font-semibold tracking-[-0.01em] sm:inline">WhatsApp us</span>
    </a>
  );
}
