import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';

const points = [
  'Live, interactive online classrooms',
  'Personalised mentoring for every student',
  'Cambridge-aligned academic pathways',
];

export function About() {
  return (
    <section id="about" className="py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-20">
        {/* Image */}
        <Reveal className="relative order-2 lg:order-1">
          <div className="relative overflow-hidden rounded-3xl shadow-xl ring-1 ring-charcoal-900/5">
            <img
              src="https://images.pexels.com/photos/7156144/pexels-photo-7156144.jpeg?auto=compress&cs=tinysrgb&h=850&w=1200"
              alt="Teacher engaging with students"
              className="aspect-[4/3] w-full object-cover"
              loading="lazy"
            />
          </div>
          <div className="absolute -right-4 -top-4 hidden h-24 w-24 rounded-2xl bg-crimson/10 sm:block" />
          <div className="absolute -bottom-5 -left-5 hidden rounded-2xl border border-charcoal-200 bg-white px-5 py-4 shadow-lg dark:border-charcoal-700 dark:bg-charcoal-800 sm:block">
            <p className="font-display text-3xl font-extrabold text-crimson">
              Aark
            </p>
            <p className="text-xs font-medium uppercase tracking-widest text-charcoal-500 dark:text-charcoal-400">
              Est. Pakistan
            </p>
          </div>
        </Reveal>

        {/* Copy */}
        <Reveal className="order-1 lg:order-2" delay={120}>
          <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-crimson">
            About Aark
          </p>
          <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-charcoal-900 text-balance dark:text-white sm:text-4xl lg:text-[2.75rem]">
            Redefining How Pakistan Learns.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-charcoal-500 text-pretty dark:text-charcoal-300">
            Aark Academy is an online-first educational institute built for the
            modern student. We bring together experienced educators, a
            thoughtfully structured curriculum and flexible digital classrooms —
            so learning fits around life, not the other way around.
          </p>

          <ul className="mt-7 space-y-3">
            {points.map((point) => (
              <li
                key={point}
                className="flex items-center gap-3 text-charcoal-700 dark:text-charcoal-200"
              >
                <CheckCircle2 className="h-5 w-5 shrink-0 text-crimson" />
                <span className="font-medium">{point}</span>
              </li>
            ))}
          </ul>

          <div className="mt-9">
            <Button href="#programs" variant="secondary">
              Learn More
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
