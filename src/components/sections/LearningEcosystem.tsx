import { useState } from 'react';
import { BookMarked, Laptop2, Users2 } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';

const pillars = [
  {
    icon: Users2,
    title: 'Expert Educators',
    short: 'Guidance',
    body: 'Subject specialists who teach live, answer questions and mentor each student’s progress.',
    pos: { x: 50, y: 13 },
  },
  {
    icon: BookMarked,
    title: 'Structured Learning',
    short: 'Structure',
    body: 'Organised, well-paced programmes and academic resources with clear milestones.',
    pos: { x: 17, y: 80 },
  },
  {
    icon: Laptop2,
    title: 'Digital Learning',
    short: 'Access',
    body: 'An accessible online environment — live classes and recorded sessions from anywhere in Pakistan.',
    pos: { x: 83, y: 80 },
  },
];

const hub = { x: 50, y: 58 };

export function LearningEcosystem() {
  const [active, setActive] = useState(0);

  return (
    <section
      data-spot="section"
      className="grain relative isolate overflow-hidden bg-charcoal-800 text-white dark:border-y dark:border-white/[0.06]"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="band-grid absolute inset-0" />
        <div className="absolute -left-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-crimson/[0.12] blur-[140px]" />
      </div>

      <div className="container-x section-y">
        <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-5">
            <span className="eyebrow !text-charcoal-300">The Aark Ecosystem</span>
            <h2 className="mt-6 font-display text-[2.25rem] font-bold leading-[1.04] tracking-[-0.035em] text-white text-balance sm:text-5xl lg:text-[3.5rem]">
              More than just{' '}
              <span className="accent-serif text-crimson-400">online classes.</span>
            </h2>
            <p className="mt-6 max-w-md text-lede text-charcoal-300">
              Aark brings teaching, academic structure and technology together —
              so every lesson is part of a connected learning experience.
            </p>

            <ol className="mt-10 border-t border-white/10">
              {pillars.map((p, i) => {
                const on = i === active;
                return (
                  <li key={p.title} className="border-b border-white/10">
                    <button
                      type="button"
                      onMouseEnter={() => setActive(i)}
                      onFocus={() => setActive(i)}
                      onClick={() => setActive(i)}
                      aria-pressed={on}
                      className="group relative grid w-full grid-cols-[2.5rem_1fr] gap-x-2 py-5 text-left"
                    >
                      <span
                        className={`absolute left-0 top-[-1px] h-px w-full origin-left bg-crimson transition-transform duration-700 ease-premium ${
                          on ? 'scale-x-100' : 'scale-x-0'
                        }`}
                      />
                      <span className={`pt-1 text-xs font-semibold tabular-nums tracking-[0.04em] ${on ? 'text-crimson-400' : 'text-charcoal-400'}`}>
                        0{i + 1}
                      </span>
                      <span>
                        <span
                          className={`block font-display text-lg font-semibold tracking-[-0.02em] transition-colors duration-300 ${
                            on ? 'text-white' : 'text-charcoal-300 group-hover:text-white'
                          }`}
                        >
                          {p.title}
                        </span>
                        <span
                          className={`grid transition-[grid-template-rows,opacity] duration-500 ease-premium ${
                            on ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                          }`}
                        >
                          <span className="overflow-hidden">
                            <span className="block max-w-sm pt-2 body-copy text-charcoal-300">
                              {p.body}
                            </span>
                          </span>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </Reveal>

          <Reveal className="lg:col-span-7" delay={120}>
            <div className="relative mx-auto aspect-square w-full max-w-[560px]">
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
                <circle cx={hub.x} cy={hub.y} r="22" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="0.2" />
                <circle cx={hub.x} cy={hub.y} r="36" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.2" strokeDasharray="0.6 1.2" />
                <polygon
                  points={pillars.map((p) => `${p.pos.x},${p.pos.y}`).join(' ')}
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="0.2"
                />
                {pillars.map((p, i) => (
                  <g key={p.title}>
                    <line
                      x1={hub.x}
                      y1={hub.y}
                      x2={p.pos.x}
                      y2={p.pos.y}
                      stroke="rgba(255,255,255,0.16)"
                      strokeWidth="0.25"
                    />
                    <line
                      x1={hub.x}
                      y1={hub.y}
                      x2={p.pos.x}
                      y2={p.pos.y}
                      stroke="#ED2947"
                      strokeWidth="0.45"
                      strokeDasharray="1.2 1.6"
                      className={`flow-line transition-opacity duration-500 ${i === active ? 'opacity-100' : 'opacity-0'}`}
                    />
                  </g>
                ))}
              </svg>

              <div
                className="absolute grid h-[30%] w-[30%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-charcoal-900/80 text-center shadow-[0_0_80px_-20px_rgba(237,41,71,0.55)]"
                style={{ left: `${hub.x}%`, top: `${hub.y}%` }}
              >
                <span>
                  <span className="block font-display text-xl font-extrabold tracking-[-0.03em] sm:text-3xl">Aark</span>
                  <span className="mt-1 block label-caps !text-[0.75rem] text-crimson-300 sm:!text-[0.75rem]">
                    Learning
                  </span>
                </span>
              </div>

              {pillars.map(({ icon: Icon, title, short, pos }, i) => {
                const on = i === active;
                return (
                  <button
                    key={title}
                    type="button"
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => setActive(i)}
                    aria-label={title}
                    className="group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-3"
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  >
                    <span
                      className={`relative grid h-14 w-14 place-items-center rounded-full border transition-[background-color,border-color,color,box-shadow] duration-500 ease-premium sm:h-[4.5rem] sm:w-[4.5rem] ${
                        on
                          ? 'border-crimson bg-crimson text-white shadow-[0_0_0_8px_rgba(237,41,71,0.12)]'
                          : 'border-white/20 bg-charcoal-900 text-charcoal-200 group-hover:border-white/50'
                      }`}
                    >
                      <Icon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.5} />
                    </span>
                    <span className="max-w-[5.75rem] text-center text-balance sm:max-w-none sm:whitespace-nowrap">
                      <span className={`block font-display text-[0.75rem] font-semibold leading-tight sm:text-sm ${on ? 'text-white' : 'text-charcoal-300'}`}>
                        {title}
                      </span>
                      <span className="mt-1 block label-caps !text-[0.75rem] text-charcoal-400 sm:mt-1.5 sm:!text-[0.75rem]">{short}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
