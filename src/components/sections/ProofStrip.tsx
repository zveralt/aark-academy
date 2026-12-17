import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { PlaceholderChip, SampleChip } from '@/components/ui/Placeholder';
import { proofStats, type ProofStat } from '@/data/proof';

/** "3,400+" → { target: 3400, prefix: '', suffix: '+' }; null when the value is not a number. */
function parseStat(value: string) {
  const match = /^(\D*)([\d,]+)(\D*)$/.exec(value.trim());
  if (!match) return null;
  return { prefix: match[1]!, target: Number(match[2]!.replace(/,/g, '')), suffix: match[3]! };
}

/** Counts up from 0 the first time the card scrolls into view (once; off with reduced motion). */
function useCountUp(value: string, ref: React.RefObject<HTMLElement>) {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const parsed = parseStat(value);
    const el = ref.current;
    if (!parsed || !el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const format = (n: number) => `${parsed.prefix}${Math.round(n).toLocaleString('en-US')}${parsed.suffix}`;
    let raf = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / 1400);
          setShown(format(parsed.target * (1 - Math.pow(1 - t, 4))));
          if (t < 1) raf = requestAnimationFrame(step);
        };
        setShown(format(0));
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, ref]);
  return shown;
}

/**
 * The light inside a card glides after the cursor instead of jumping to it. Runs only while it is
 * catching up, and writes two CSS variables that move a layer with transform.
 */
function useCursorLight(ref: React.RefObject<HTMLElement>) {
  const light = useRef({ x: 0, y: 0, tx: 0, ty: 0, raf: 0, last: 0, leftAt: -Infinity });
  useEffect(() => {
    const l = light.current;
    return () => cancelAnimationFrame(l.raf);
  }, []);

  const tick = (now: number) => {
    const l = light.current;
    // Time-based easing, so the glide is the same on 60Hz and 144Hz screens.
    const k = 1 - Math.exp(-Math.min(now - l.last, 64) / 110);
    l.last = now;
    l.x += (l.tx - l.x) * k;
    l.y += (l.ty - l.y) * k;
    const settled = Math.abs(l.tx - l.x) < 0.3 && Math.abs(l.ty - l.y) < 0.3;
    ref.current?.style.setProperty('--sx', `${l.x.toFixed(1)}px`);
    ref.current?.style.setProperty('--sy', `${l.y.toFixed(1)}px`);
    l.raf = settled ? 0 : requestAnimationFrame(tick);
  };
  const aim = (e: PointerEvent<HTMLElement>, entering: boolean) => {
    if (e.pointerType === 'touch') return;
    const l = light.current;
    const r = e.currentTarget.getBoundingClientRect();
    l.tx = e.clientX - r.left;
    l.ty = e.clientY - r.top;
    // Start under the cursor once the last hover has faded out; before that, glide from where it was.
    if (entering && performance.now() - l.leftAt > 600) {
      l.x = l.tx;
      l.y = l.ty;
    }
    if (!l.raf) {
      l.last = performance.now();
      l.raf = requestAnimationFrame(tick);
    }
  };
  return {
    onPointerEnter: (e: PointerEvent<HTMLElement>) => aim(e, true),
    onPointerMove: (e: PointerEvent<HTMLElement>) => aim(e, false),
    onPointerLeave: () => {
      light.current.leftAt = performance.now();
    },
  };
}

function StatCard({ stat }: { stat: ProofStat }) {
  const ref = useRef<HTMLDivElement>(null);
  const shown = useCountUp(stat.value, ref);
  const light = useCursorLight(ref);
  return (
    <div
      ref={ref}
      {...(stat.placeholder ? undefined : light)}
      className={`stat-card group relative min-w-0 rounded-xl bg-white/80 px-2.5 py-3 dark:bg-charcoal-800/70 sm:rounded-2xl sm:px-4 sm:py-4 ${
        stat.placeholder ? 'border-2 border-dashed border-crimson-600/70' : 'stat-card-live border border-charcoal-900/10 dark:border-white/10'
      }`}
    >
      {!stat.placeholder && (
        <>
          <span aria-hidden className="stat-card-shadow pointer-events-none absolute inset-0 rounded-[inherit]" />
          <span aria-hidden className="stat-card-glow pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
            <span className="stat-card-light" />
          </span>
          <span aria-hidden className="stat-card-ring pointer-events-none absolute -inset-px overflow-hidden rounded-[inherit]">
            <span className="stat-card-light" />
          </span>
        </>
      )}
      {/* Own line above the number, so the pill can never sit on top of it at any card width. */}
      {stat.sample && <SampleChip className="relative z-[1] mb-2 sm:mb-2.5" />}
      {stat.placeholder && <PlaceholderChip className="absolute -top-2 right-2 !px-1.5 !text-[0.5625rem] sm:right-3" />}
      <dd className="stat-num relative z-[1] !block w-fit origin-left font-display text-[1.25rem] font-bold leading-none tracking-[-0.03em] tabular-nums text-charcoal-900 dark:text-white sm:text-[2rem]">
        <span className="stat-num-base">{shown}</span>
        <span aria-hidden className="stat-num-warm absolute inset-0">
          {shown}
        </span>
      </dd>
      <dt className="relative z-[1] mt-1.5 text-[0.6875rem] leading-snug text-charcoal-600 dark:text-charcoal-300 sm:text-[0.8125rem]">
        {stat.label}
        <span aria-hidden className="stat-line mt-1.5 block h-[2px] w-10 rounded-full bg-crimson" />
      </dt>
    </div>
  );
}

/**
 * Headline numbers (src/data/proof.ts), shown in the hero. Placeholder values render in the
 * PLACEHOLDER style until the owner fills them in. Compact 3-across on phones.
 */
export function ProofStrip({ className = '' }: { className?: string }) {
  return (
    <dl aria-label="Aark in numbers" className={`grid grid-cols-3 gap-2 sm:gap-4 ${className}`}>
      {proofStats.map((s) => (
        <StatCard key={s.id} stat={s} />
      ))}
    </dl>
  );
}
