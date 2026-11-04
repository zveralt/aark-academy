import { Facebook, GraduationCap, Instagram, Linkedin, Mail, MapPin, Phone, Youtube } from 'lucide-react';
import { navLinks, programs } from '@/data/content';

const socials = [
  { icon: Facebook, label: 'Facebook', href: '#' },
  { icon: Instagram, label: 'Instagram', href: '#' },
  { icon: Linkedin, label: 'LinkedIn', href: '#' },
  { icon: Youtube, label: 'YouTube', href: '#' },
];

const contact = [
  { icon: Mail, label: 'info@aarkacademy.edu.pk' },
  { icon: Phone, label: '+92 300 0000000' },
  { icon: MapPin, label: 'Online-first · Serving Pakistan' },
];

export function Footer() {
  return (
    <footer
      id="contact"
      className="border-t border-charcoal-800 bg-charcoal-900 text-charcoal-300"
    >
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4 lg:grid-cols-5">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-crimson text-white">
                <GraduationCap className="h-5 w-5" strokeWidth={2.25} />
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-display text-lg font-extrabold text-white">
                  Aark
                </span>
                <span className="font-display text-[0.625rem] font-semibold uppercase tracking-[0.28em] text-crimson">
                  Academy
                </span>
              </span>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-charcoal-400">
              An online-first educational institute empowering students across
              Pakistan with accessible, engaging and high-quality education.
            </p>

            <ul className="mt-6 space-y-3">
              {contact.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="flex items-center gap-3 text-sm text-charcoal-400"
                >
                  <Icon className="h-4 w-4 text-crimson" />
                  {label}
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Navigate
            </h4>
            <ul className="mt-5 space-y-3">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-sm text-charcoal-400 transition-colors hover:text-crimson"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Programs */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Programs
            </h4>
            <ul className="mt-5 space-y-3">
              {programs.map((p) => (
                <li key={p.title}>
                  <a
                    href={p.href}
                    className="text-sm text-charcoal-400 transition-colors hover:text-crimson"
                  >
                    {p.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Social + portal */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Connect
            </h4>
            <div className="mt-5 flex gap-2.5">
              {socials.map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="grid h-10 w-10 place-items-center rounded-full border border-charcoal-700 text-charcoal-300 transition-all hover:border-crimson hover:bg-crimson hover:text-white"
                >
                  <Icon className="h-4.5 w-4.5" />
                </a>
              ))}
            </div>
            <a
              href="#portal"
              className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-white transition-colors hover:text-crimson"
            >
              Student Portal →
            </a>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-charcoal-800 pt-8 text-xs text-charcoal-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Aark Academy. All rights reserved.</p>
          <p>
            Education Without Boundaries · Crafted for students across Pakistan.
          </p>
        </div>
      </div>
    </footer>
  );
}
