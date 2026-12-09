import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { LMS_LOGIN, SIGNUP_HREF } from '@/data/lms';

/**
 * Old /student-portal links. Sign-in happens on Learn360 itself (same tab); signup is the
 * homepage form. ?mode=register goes to signup, everything else to the Learn360 login page.
 */
export function StudentPortalPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toSignup = params.get('mode') === 'register';

  useEffect(() => {
    if (toSignup) navigate(SIGNUP_HREF, { replace: true });
    else window.location.replace(LMS_LOGIN);
  }, [navigate, toSignup]);

  return (
    <section className="container-x flex min-h-[60vh] flex-col items-center justify-center py-32 text-center">
      <p className="text-[0.9375rem] text-charcoal-600 dark:text-charcoal-300">
        {toSignup ? 'Taking you to account signup…' : 'Taking you to the Learn360 login page…'}
      </p>
      {!toSignup && (
        <a href={LMS_LOGIN} className="mt-4 text-[0.9375rem] font-medium text-crimson-600 underline underline-offset-4 dark:text-crimson-300">
          Continue to Learn360
        </a>
      )}
    </section>
  );
}
