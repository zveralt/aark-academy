import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AiTutorFab } from '@/components/AiTutorFab';
import { WhatsAppFab } from '@/components/WhatsAppFab';

/** Full-screen chat surfaces: no floating buttons over their composer. */
const HIDE_ALL = new Set(['/ai-tutor', '/student-portal']);
/** The contact page already offers its own ways to reach Aark, so the Tutor button stays off there,
 * and on phones the WhatsApp button too (it would sit on the form fields). */
const OWN_CONTACT = new Set(['/contact']);

/**
 * True while the visitor is swiping down the page (reading), false once they swipe back up.
 * Follows the finger rather than reading scrollY, which would force a layout on every scroll event.
 */
function useReadingDown(pathname: string) {
  const [down, setDown] = useState(false);
  useEffect(() => {
    setDown(false);
    let y = 0;
    const start = (e: TouchEvent) => {
      y = e.touches[0]!.clientY;
    };
    const move = (e: TouchEvent) => {
      const dy = e.touches[0]!.clientY - y;
      if (Math.abs(dy) < 24) return;
      y = e.touches[0]!.clientY;
      setDown(dy < 0);
    };
    window.addEventListener('touchstart', start, { passive: true });
    window.addEventListener('touchmove', move, { passive: true });
    return () => {
      window.removeEventListener('touchstart', start);
      window.removeEventListener('touchmove', move);
    };
  }, [pathname]);
  return down;
}

export function FloatingActions() {
  const { pathname } = useLocation();
  const tucked = useReadingDown(pathname);
  if (HIDE_ALL.has(pathname)) return null;

  // Hidden while a teacher popup is open: they would cover its buttons.
  // Phones: the buttons slip away while reading down, so they don't sit on top of content.
  const corner = `pointer-events-none fixed bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 transition-[transform,opacity,visibility] duration-300 ease-[cubic-bezier(.16,1,.3,1)] sm:bottom-6 [body:has([data-faculty-popup])_&]:invisible [body:has([data-faculty-popup])_&]:opacity-0 ${
    tucked ? 'max-sm:invisible max-sm:translate-y-6 max-sm:opacity-0' : ''
  }`;

  return (
    <>
      <div className={`${corner} left-[max(1rem,env(safe-area-inset-left))] sm:left-6 ${OWN_CONTACT.has(pathname) ? 'max-sm:hidden' : ''}`}>
        <WhatsAppFab />
      </div>
      {!OWN_CONTACT.has(pathname) && (
        <div className={`${corner} right-[max(1rem,env(safe-area-inset-right))] sm:right-6`}>
          <AiTutorFab />
        </div>
      )}
    </>
  );
}
