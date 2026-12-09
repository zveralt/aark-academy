import { useLocation } from 'react-router-dom';
import { AiTutorFab } from '@/components/AiTutorFab';
import { WhatsAppFab } from '@/components/WhatsAppFab';

/** Full-screen chat surfaces: no floating buttons over their composer. */
const HIDE_ALL = new Set(['/ai-tutor', '/student-portal']);
/** The contact page already offers its own ways to reach Aark, so the Tutor button stays off there. */
const HIDE_TUTOR = new Set(['/contact']);

export function FloatingActions() {
  const { pathname } = useLocation();
  if (HIDE_ALL.has(pathname)) return null;

  const corner = 'pointer-events-none fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-50 sm:bottom-6';

  return (
    <>
      <div className={`${corner} left-[max(1.25rem,env(safe-area-inset-left))] sm:left-6`}>
        <WhatsAppFab />
      </div>
      {!HIDE_TUTOR.has(pathname) && (
        <div className={`${corner} right-[max(1.25rem,env(safe-area-inset-right))] sm:right-6`}>
          <AiTutorFab />
        </div>
      )}
    </>
  );
}
