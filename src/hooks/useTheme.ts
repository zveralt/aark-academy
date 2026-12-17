import { startTransition, useEffect, useRef, useState, useCallback } from 'react';
import { isHydrating } from '@/lib/hydration';

type Theme = 'light' | 'dark';

const STORAGE_KEY = 'aark-theme';

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'dark';
  const stored = window.localStorage.getItem(STORAGE_KEY) as Theme | null;
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export function useTheme() {
  // While hydrating the prerendered HTML, start from the server value ('dark'), then switch to the stored/OS theme.
  // The <html> class is already correct before paint (inline script in index.html), so only the toggle icon updates.
  const [theme, setTheme] = useState<Theme>(() => (isHydrating() ? 'dark' : getInitialTheme()));
  const synced = useRef(!isHydrating());

  useEffect(() => {
    if (!synced.current) {
      synced.current = true;
      const actual = getInitialTheme();
      if (actual !== theme) {
        // A transition, so it waits for the page's Suspense boundary to finish hydrating (React error #421).
        startTransition(() => setTheme(actual));
        return;
      }
    }
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  return { theme, toggleTheme };
}
