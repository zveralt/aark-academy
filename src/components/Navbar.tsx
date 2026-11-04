import { useEffect, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { Button } from '@/components/ui/Button';
import { navLinks } from '@/data/content';

type NavbarProps = {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
};

export function Navbar({ theme, onToggleTheme }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lock body scroll while the mobile menu is open.
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-charcoal-200/70 bg-offwhite/85 backdrop-blur-xl dark:border-charcoal-700/60 dark:bg-charcoal-900/85'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8 lg:h-20">
        <Logo />

        {/* Desktop links */}
        <ul className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="relative rounded-full px-4 py-2 text-sm font-medium text-charcoal-600 transition-colors hover:text-charcoal-900 dark:text-charcoal-300 dark:hover:text-white"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className="grid h-10 w-10 place-items-center rounded-full border border-charcoal-200 text-charcoal-700 transition-all hover:border-crimson hover:text-crimson dark:border-charcoal-700 dark:text-charcoal-200 dark:hover:border-crimson dark:hover:text-crimson-300"
          >
            {theme === 'dark' ? (
              <Sun className="h-4.5 w-4.5" />
            ) : (
              <Moon className="h-4.5 w-4.5" />
            )}
          </button>

          <a
            href="#portal"
            className="hidden text-sm font-semibold text-charcoal-700 transition-colors hover:text-crimson dark:text-charcoal-200 dark:hover:text-crimson-300 sm:inline"
          >
            Student Portal
          </a>

          <Button href="#admissions" className="hidden sm:inline-flex">
            Apply Now
          </Button>

          {/* Mobile menu trigger */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={open}
            className="grid h-10 w-10 place-items-center rounded-full border border-charcoal-200 text-charcoal-700 transition-colors hover:text-crimson dark:border-charcoal-700 dark:text-charcoal-200 lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      <div
        className={`overflow-hidden border-t border-charcoal-200/70 bg-offwhite transition-[max-height,opacity] duration-300 dark:border-charcoal-700/60 dark:bg-charcoal-900 lg:hidden ${
          open ? 'max-h-[32rem] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <ul className="flex flex-col gap-1 px-5 py-5 sm:px-8">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={() => setOpen(false)}
                className="block rounded-xl px-4 py-3 text-base font-medium text-charcoal-700 transition-colors hover:bg-charcoal-100 hover:text-charcoal-900 dark:text-charcoal-200 dark:hover:bg-charcoal-800 dark:hover:text-white"
              >
                {link.label}
              </a>
            </li>
          ))}
          <li className="mt-3 flex flex-col gap-3">
            <Button href="#portal" variant="outline" className="w-full">
              Student Portal
            </Button>
            <Button href="#admissions" className="w-full">
              Apply Now
            </Button>
          </li>
        </ul>
      </div>
    </header>
  );
}
