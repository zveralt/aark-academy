import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Navigate to a `/?…#register` href (so the form reads the query params) and always scroll
 * to the form — the app's hash scroll only fires when the hash changes.
 */
export function useRegisterJump() {
  const navigate = useNavigate();
  return useCallback(
    (href: string) => {
      navigate(href, { preventScrollReset: true });
      requestAnimationFrame(() => {
        const el = document.getElementById('register');
        el?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      });
    },
    [navigate],
  );
}
