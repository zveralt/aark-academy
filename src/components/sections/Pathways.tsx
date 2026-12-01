import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import { programs, type Program } from '@/data/content';

function StageIndicator({ stage, label, lit }: { stage: Program['stage']; label: string; lit: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-end gap-[3px]" aria-hidden>
        {[1, 2, 3].map((n) => {
          const filled = stage === 0 || n <= stage;
          return (
            <span
              key={n}
              style={{ height: `${6 + n * 4}px`, transitionDelay: `${n * 60}ms` }}
              className={`w-[5px] rounded-[1px] transition-colors duration-500 ${
                stage === 0
                  ? 'border border-dashed border-crimson/70 bg-transparent'
                  : filled
                    ? lit
                      ? 'bg-crimson'
                      : 'bg-charcoal-900/70 dark:bg-white/70'
                    : 'bg-charcoal-900/15 dark:bg-white/15'
              }`}
            />
          );
        })}
      </div>
      <span className="label-caps">{label}</span>
    </div>
  );
}

export function Pathways() {
  const [active, setActive] = useState(0);

  return (
    <section id="programs" className="section-y">
      <div className="container-x">
        <Reveal className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <span className="eyebrow">Academic Pathways</span>
            <h2 className="h-section mt-6">
              A pathway for every{' '}
              <span className="accent-serif text-crimson">ambition.</span>
            </h2>
          </div>
          <p className="lede max-w-md lg:col-span-5 lg:justify-self-end">
            Cambridge-aligned programmes and focused subject tuition — each
            built around a clear direction of progress.
          </p>
        </Reveal>

        <Reveal className="mt-16 flex flex-col gap-3 lg:mt-20 lg:h-[36rem] lg:flex-row" delay={100}>
          {programs.map((p, i) => {
            const open = i === active;
            return (
              <article
                key={p.title}
                data-spot
                onMouseEnter={() => setActive(i)}
                onFocusCapture={() => setActive(i)}
                onClick={() => setActive(i)}
                className={`group relative h-[22rem] overflow-hidden rounded-[1rem] border border-charcoal-900/10 bg-white/75 backdrop-blur-[2px] transition-[flex-grow,border-color] duration-700 ease-premium dark:border-white/[0.08] dark:bg-charcoal-800/60 sm:h-[26rem] lg:h-auto lg:min-w-0 lg:basis-0 ${
                  open ? 'lg:grow-[2.7]' : 'lg:grow hover:border-charcoal-900/25 dark:hover:border-white/20'
                }`}
              >
                <div
                  className={`absolute inset-0 transition-opacity duration-700 ease-premium ${
                    open ? 'opacity-100' : 'opacity-100 lg:opacity-0'
                  }`}
                >
                  <img
                    src={p.image}
                    alt=""
                    className={`h-full w-full object-cover transition-transform duration-[1400ms] ease-premium ${
                      open ? 'scale-100' : 'scale-110'
                    }`}
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/95 via-charcoal-950/55 to-charcoal-950/10" />
                </div>

                <div
                  className={`relative z-[1] flex h-full flex-col justify-between p-6 transition-colors duration-500 sm:p-8 ${
                    open ? 'text-white' : 'text-white lg:text-charcoal-900 lg:dark:text-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="text-xs font-semibold tabular-nums tracking-[0.04em] opacity-70">0{i + 1}</span>
                    <span
                      aria-hidden
                      className={`font-display font-extrabold leading-[0.8] tracking-[-0.06em] transition-all duration-700 ease-premium [-webkit-text-fill-color:transparent] [-webkit-text-stroke:1.25px_currentColor] ${
                        open
                          ? 'text-[3.5rem] opacity-60 sm:text-[5rem]'
                          : 'text-[3.5rem] opacity-60 sm:text-[5rem] lg:text-[6.5rem] lg:opacity-30 lg:group-hover:opacity-60'
                      }`}
                    >
                      {p.code}
                    </span>
                  </div>

                  <div>
                    <div className={open ? 'text-white/85' : 'text-white/85 lg:text-charcoal-500 lg:dark:text-charcoal-300'}>
                      <StageIndicator stage={p.stage} label={p.stageLabel} lit={open} />
                    </div>
                    <h3 className="mt-5 font-display text-[1.75rem] font-bold leading-[1.05] tracking-[-0.035em] sm:text-[2rem]">
                      {p.title.length < 10 ? p.title.replace('-', '\u2011') : p.title}
                    </h3>
                    <p className="mt-2 label-caps text-crimson-300">{p.tag}</p>

                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-700 ease-premium ${
                        open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[1fr] opacity-100 lg:grid-rows-[0fr] lg:opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="body-copy max-w-md pt-4 text-white/80">{p.description}</p>
                        <ul className="mt-5 flex flex-wrap gap-2">
                          {p.focus.map((f) => (
                            <li
                              key={f}
                              className="rounded-full border border-white/20 px-3 py-1 text-[0.75rem] font-medium text-white/85"
                            >
                              {f}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <Link
                      to={p.href}
                      className="mt-7 inline-flex items-center gap-3 text-[0.875rem] font-medium leading-snug"
                    >
                      <span className="link-underline">Explore pathway</span>
                      <span
                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-all duration-500 ease-premium ${
                          open
                            ? 'border-crimson bg-crimson text-white'
                            : 'border-white/30 lg:border-charcoal-900/20 lg:dark:border-white/20'
                        }`}
                      >
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-500 ease-premium group-hover:rotate-45" />
                      </span>
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
