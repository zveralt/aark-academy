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
  const [active, setActive] = useState('#home');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = navLinks
      .map((l) => document.querySelector(l.href))
      .filter((el): el is Element => Boolean(el));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(`#${e.target.id}`);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const iconBtn =
    'grid h-10 w-10 place-items-center rounded-full border border-charcoal-900/10 text-charcoal-700 transition-colors duration-300 hover:border-charcoal-900/30 hover:text-charcoal-900 dark:border-white/10 dark:text-charcoal-200 dark:hover:border-white/30 dark:hover:text-white';

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500 ease-premium ${
        open
          ? 'border-b border-charcoal-900/[0.07] bg-offwhite dark:border-white/[0.06] dark:bg-charcoal-900'
          : scrolled
          ? 'border-b border-charcoal-900/[0.07] bg-offwhite/80 backdrop-blur-xl backdrop-saturate-150 dark:border-white/[0.06] dark:bg-charcoal-900/80'
          : 'border-b border-transparent'
      }`}
    >
      <div aria-hidden className="h-[2px] bg-crimson" />
      <nav className="container-x flex h-[5.25rem] items-center justify-between gap-6 lg:h-[5.75rem]">
        <Logo />

        <ul className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => {
            const isActive = active === link.href;
            return (
              <li key={link.href}>
                <a
                  href={link.href}
                  className={`relative inline-flex h-10 items-center px-3.5 text-[0.875rem] font-medium tracking-[-0.003em] transition-colors duration-300 ${
                    isActive
                      ? 'text-charcoal-900 dark:text-white'
                      : 'text-charcoal-500 hover:text-charcoal-900 dark:text-charcoal-400 dark:hover:text-white'
                  }`}
                >
                  {link.label}
                  <span
                    className={`absolute inset-x-3.5 bottom-1.5 h-px origin-left bg-crimson transition-transform duration-500 ease-premium ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className={iconBtn}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <a
            href="#portal"
            className="link-underline hidden px-2 text-[0.875rem] font-medium tracking-[-0.003em] text-charcoal-700 transition-colors hover:text-charcoal-900 dark:text-charcoal-200 dark:hover:text-white md:inline"
          >
            Student Portal
          </a>

          <Button href="#admissions" className="hidden !h-10 sm:inline-flex">
            Apply Now
          </Button>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={open}
            className={`${iconBtn} lg:hidden`}
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      <div
        className={`grid transition-[grid-template-rows,opacity] duration-500 ease-premium lg:hidden ${
          open ? 'visible grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <ul className="container-x flex flex-col border-t border-charcoal-900/[0.07] pb-8 pt-4 dark:border-white/[0.06]">
            {navLinks.map((link, i) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline gap-4 border-b border-charcoal-900/[0.07] py-4 font-display text-2xl font-semibold tracking-tight text-charcoal-900 transition-colors hover:text-crimson dark:border-white/[0.06] dark:text-white"
                >
                  <span className="w-6 text-xs font-medium tabular-nums text-charcoal-400">
                    0{i + 1}
                  </span>
                  {link.label}
                </a>
              </li>
            ))}
            <li className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button href="#portal" variant="outline" className="w-full sm:w-auto">
                Student Portal
              </Button>
              <Button href="#admissions" className="w-full sm:w-auto">
                Apply Now
              </Button>
            </li>
          </ul>
        </div>
      </div>
    </header>
  );
}
