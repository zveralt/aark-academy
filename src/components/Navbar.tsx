import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, Moon, Sun, X } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { Button } from '@/components/ui/Button';
import { courseCategoryLinks, facultyLinks, navLinks, type NavLink } from '@/data/content';
import { LMS_LOGIN, SIGNUP_HREF } from '@/data/lms';
import { useHasAccount } from '@/hooks/useHasAccount';

type NavbarProps = {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
};

/** Visitors without an account: the website's create-an-account form (homepage #register). */
const SIGN_UP_HREF = '/#register';
const authLinkClass =
  'hidden h-10 items-center px-2 text-[0.875rem] font-medium text-charcoal-700 transition-colors duration-300 ease-premium hover:text-crimson-700 dark:text-charcoal-200 dark:hover:text-crimson-300 sm:inline-flex';

/** Dropdowns: the first item is the "All …" link. */
const SUBMENUS: Record<string, NavLink[]> = {
  '/courses': [{ label: 'All courses', href: '/courses' }, ...courseCategoryLinks],
  '/faculty': facultyLinks,
};

/** Phone menu submenus hold O Level and A Level only. */
const mobileSubmenu = (href: string) => SUBMENUS[href]?.filter((l) => /^[OA] Level/.test(l.label));

export function Navbar({ theme, onToggleTheme }: NavbarProps) {
  const hasAccount = useHasAccount();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);
  /** Phone menu: the expanded submenu (none by default). */
  const [expanded, setExpanded] = useState<string | null>(null);
  const { pathname, hash } = useLocation();

  useEffect(() => {
    // A 16px marker at the very top of the page: once it leaves the viewport the page has scrolled.
    // Watching it with IntersectionObserver avoids reading scrollY in a scroll handler, which forced
    // a full-page layout on every scroll event while sections were animating (the main cause of jank).
    const marker = document.createElement('div');
    marker.setAttribute('aria-hidden', 'true');
    marker.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:16px;pointer-events:none;visibility:hidden';
    document.body.prepend(marker);
    if (typeof IntersectionObserver === 'undefined') {
      setScrolled(window.scrollY > 16);
      return () => marker.remove();
    }
    const io = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    io.observe(marker);
    return () => {
      io.disconnect();
      marker.remove();
    };
  }, []);

  useEffect(() => {
    setOpen(false);
    setMenuOpen(null);
  }, [pathname, hash]);

  useEffect(() => {
    if (!open) setExpanded(null);
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const iconBtn =
    'grid h-11 w-11 place-items-center rounded-full border border-charcoal-900/10 text-charcoal-700 transition-colors duration-300 hover:border-charcoal-900/30 hover:text-charcoal-900 dark:border-white/10 dark:text-charcoal-200 dark:hover:border-white/30 dark:hover:text-white sm:h-10 sm:w-10';

  function isActive(href: string) {
    if (href === '/') return pathname === '/' && hash !== '#admissions';
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[60] pt-[env(safe-area-inset-top)] transition-[background-color,border-color] duration-300 ease-[cubic-bezier(.16,1,.3,1)] ${
        open
          ? 'border-b border-charcoal-900/[0.07] bg-offwhite dark:border-white/[0.06] dark:bg-charcoal-900'
          : scrolled
          ? 'border-b border-charcoal-900/[0.07] site-header-solid bg-offwhite dark:border-white/[0.06] dark:bg-charcoal-900 lg:bg-offwhite/85 lg:backdrop-blur-xl lg:backdrop-saturate-150 lg:dark:bg-charcoal-900/85'
          : 'border-b border-transparent'
      }`}
    >
      <div aria-hidden className="h-[2px] bg-crimson" />
      {/* While the phone menu is open, the bar and panel carry their own background: the dim layer below
          (z -10) paints over the header's. */}
      <nav className={`container-x flex h-[4.75rem] items-center justify-between gap-3 sm:h-[5.25rem] sm:gap-6 lg:h-[5.75rem] ${open ? 'bg-offwhite dark:bg-charcoal-900' : ''}`}>
        <Logo className="h-12 sm:h-14 lg:h-16" />

        <ul className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => {
            const submenu = SUBMENUS[link.href];
            if (submenu) {
              const coursesOpen = menuOpen === link.href;
              return (
                <li
                  key={link.href}
                  className="relative"
                  onMouseEnter={() => setMenuOpen(link.href)}
                  onMouseLeave={() => setMenuOpen(null)}
                  onFocus={() => setMenuOpen(link.href)}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setMenuOpen(null);
                  }}
                >
                  <Link
                    to={link.href}
                    className={`relative inline-flex h-10 items-center gap-1.5 px-3.5 text-[0.875rem] font-medium leading-none tracking-[-0.003em] transition-colors duration-300 ${
                      isActive(link.href)
                        ? 'text-charcoal-900 dark:text-white'
                        : 'text-charcoal-500 hover:text-charcoal-900 dark:text-charcoal-400 dark:hover:text-white'
                    }`}
                    aria-expanded={coursesOpen}
                    aria-haspopup="true"
                  >
                    <span className="inline-flex items-center leading-none">{link.label}</span>
                    <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center">
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform duration-300 ease-premium ${coursesOpen ? 'rotate-180' : 'rotate-0'}`}
                        aria-hidden
                      />
                    </span>
                    <span
                      className={`absolute inset-x-3.5 bottom-1.5 h-px origin-left bg-crimson transition-transform duration-500 ease-premium ${
                        isActive(link.href) ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </Link>
                  <div
                    className={`absolute left-0 top-full pt-2 transition-[opacity,transform] duration-200 ${
                      coursesOpen ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-1 opacity-0'
                    }`}
                  >
                    <ul className="min-w-[17rem] rounded-2xl border border-charcoal-900/10 bg-offwhite p-2 shadow-[0_24px_60px_-40px_rgba(16,20,24,0.55)] dark:border-white/10 dark:bg-charcoal-900">
                      {submenu.map((item, i) => (
                        <li key={item.href}>
                          <Link
                            to={item.href}
                            className={`hover-red block rounded-xl px-3.5 py-2.5 text-[0.875rem] ${i === 0 ? 'font-medium text-charcoal-900 dark:text-white' : 'text-charcoal-600 dark:text-charcoal-300'}`}
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            }

            return (
              <li key={link.href}>
                <Link
                  to={link.href}
                  className={`relative inline-flex h-10 items-center px-3.5 text-[0.875rem] font-medium leading-none tracking-[-0.003em] transition-colors duration-300 ${
                    isActive(link.href)
                      ? 'text-charcoal-900 dark:text-white'
                      : 'text-charcoal-500 hover:text-charcoal-900 dark:text-charcoal-400 dark:hover:text-white'
                  }`}
                >
                  {link.label}
                  <span
                    className={`absolute inset-x-3.5 bottom-1.5 h-px origin-left bg-crimson transition-transform duration-500 ease-premium ${
                      isActive(link.href) ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </Link>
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

          {hasAccount ? (
            <a href={LMS_LOGIN} className={authLinkClass}>
              Log in
            </a>
          ) : (
            <Link to={SIGN_UP_HREF} className={authLinkClass}>
              Sign up
            </Link>
          )}

          <Button href={SIGNUP_HREF} className="hidden !h-10 sm:inline-flex">
            Apply now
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

      {/* Dim the page behind the open mobile menu; tapping it closes the menu. */}
      <div
        aria-hidden
        onClick={() => setOpen(false)}
        className={`fixed inset-0 -z-10 bg-charcoal-950/50 backdrop-blur-[2px] transition-opacity duration-500 ease-premium lg:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      <div
        className={`grid transition-[grid-template-rows,opacity] duration-500 ease-premium lg:hidden ${
          open ? 'visible grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="max-h-[calc(100dvh-5.5rem-env(safe-area-inset-top))] overflow-y-auto bg-offwhite dark:bg-charcoal-900 overscroll-contain">
          <ul className="container-x flex flex-col border-t border-charcoal-900/[0.07] pb-[max(2rem,env(safe-area-inset-bottom))] pt-4 dark:border-white/[0.06]">
            {navLinks.map((link) => {
              const submenu = mobileSubmenu(link.href);
              const isOpen = expanded === link.href;
              const subId = `mobile-sub-${link.href.slice(1)}`;
              return (
                <li key={link.href} className="border-b border-charcoal-900/[0.07] dark:border-white/[0.06]">
                  <div className="flex items-center justify-between gap-3">
                    <Link
                      to={link.href}
                      onClick={() => setOpen(false)}
                      className="flex min-h-14 flex-1 items-center font-display text-[1.375rem] font-semibold leading-none tracking-tight text-charcoal-900 transition-colors duration-300 hover:text-crimson dark:text-white sm:text-2xl"
                    >
                      {link.label}
                    </Link>
                    {submenu && (
                      <button
                        type="button"
                        onClick={() => setExpanded(isOpen ? null : link.href)}
                        aria-expanded={isOpen}
                        aria-controls={subId}
                        aria-label={`${link.label} submenu`}
                        // 44px tap area around a 32px circle, so the circle keeps clear of the row lines.
                        className="group -mr-1.5 grid h-11 w-11 shrink-0 place-items-center rounded-full"
                      >
                        <span className="grid h-8 w-8 place-items-center rounded-full border border-charcoal-900/15 text-charcoal-800 transition-colors duration-300 group-hover:border-crimson/50 group-hover:text-crimson dark:border-white/15 dark:text-white">
                          <ChevronDown
                            aria-hidden
                            className={`h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)] ${isOpen ? 'rotate-180' : ''}`}
                          />
                        </span>
                      </button>
                    )}
                  </div>
                  {submenu && (
                    <div
                      id={subId}
                      className={`grid transition-[grid-template-rows,opacity,visibility] duration-300 ease-[cubic-bezier(.16,1,.3,1)] ${
                        isOpen ? 'visible grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <ul className="min-h-0 overflow-hidden">
                        {submenu.map((item) => (
                          <li key={item.href} className="last:pb-3">
                            <Link
                              to={item.href}
                              onClick={() => setOpen(false)}
                              className="flex min-h-11 items-center text-[1rem] leading-none text-charcoal-600 transition-colors duration-300 hover:text-crimson dark:text-charcoal-300"
                            >
                              {item.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              );
            })}
            <li className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button href={SIGNUP_HREF} className="w-full sm:w-auto">
                Apply now
              </Button>
              <Button href={hasAccount ? LMS_LOGIN : SIGN_UP_HREF} variant="outline" className="w-full sm:w-auto">
                {hasAccount ? 'Log in' : 'Sign up'}
              </Button>
            </li>
          </ul>
        </div>
      </div>
    </header>
  );
}
