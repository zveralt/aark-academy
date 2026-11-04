import { BookOpen, Globe, Users2, GraduationCap } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';

const indicators = [
  {
    icon: GraduationCap,
    title: 'Academic Programs',
    sub: 'O-Level, IGCSE & GCE pathways',
  },
  {
    icon: Users2,
    title: 'Experienced Educators',
    sub: 'Subject-specialist faculty',
  },
  {
    icon: Globe,
    title: 'Online Learning',
    sub: 'Accessible from anywhere in Pakistan',
  },
  {
    icon: BookOpen,
    title: 'Structured Curriculum',
    sub: 'Clear progression for every learner',
  },
];

export function TrustIndicators() {
  return (
    <section className="border-y border-charcoal-200/70 bg-white/60 py-10 dark:border-charcoal-700/50 dark:bg-charcoal-800/30">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-charcoal-200/70 bg-charcoal-200/70 dark:border-charcoal-700/50 dark:bg-charcoal-700/40 lg:grid-cols-4">
          {indicators.map(({ icon: Icon, title, sub }) => (
            <div
              key={title}
              className="group flex items-center gap-4 bg-offwhite px-5 py-6 transition-colors hover:bg-white dark:bg-charcoal-900 dark:hover:bg-charcoal-800/80 sm:px-6"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-charcoal-200 text-crimson transition-colors group-hover:border-crimson/40 group-hover:bg-crimson/5 dark:border-charcoal-700">
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold text-charcoal-900 dark:text-white">
                  {title}
                </p>
                <p className="truncate text-xs text-charcoal-500 dark:text-charcoal-400">
                  {sub}
                </p>
              </div>
            </div>
          ))}
        </Reveal>
        <p className="mt-4 text-center text-xs text-charcoal-400 dark:text-charcoal-500">
          Affiliations and partnerships are listed where formally verified.
        </p>
      </div>
    </section>
  );
}
