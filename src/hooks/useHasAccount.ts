import { useEffect, useState } from 'react';

/** Set after a successful sign-up on the website (Register form), so the header offers "Log in". */
export const HAS_ACCOUNT_KEY = 'aark-has-account';

export function markHasAccount() {
  try {
    localStorage.setItem(HAS_ACCOUNT_KEY, '1');
    window.dispatchEvent(new Event('aark-account'));
  } catch {
    /* storage blocked: the header keeps showing "Sign up" */
  }
}

/** False on the server and during hydration (prerendered HTML shows "Sign up"), then the stored flag. */
export function useHasAccount() {
  const [has, setHas] = useState(false);
  useEffect(() => {
    const read = () => {
      try {
        setHas(localStorage.getItem(HAS_ACCOUNT_KEY) === '1');
      } catch {
        setHas(false);
      }
    };
    read();
    window.addEventListener('aark-account', read);
    window.addEventListener('storage', read);
    return () => {
      window.removeEventListener('aark-account', read);
      window.removeEventListener('storage', read);
    };
  }, []);
  return has;
}
