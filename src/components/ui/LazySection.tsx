import { Suspense, useEffect, useRef, useState, useSyncExternalStore, type ComponentType, type CSSProperties } from 'react';
import { armSectionWarmup, isLoadAll, queueSectionWarmup, subscribeLoadAll } from '@/lib/lazySections';

type Props = {
  /** A React.lazy() component. */
  component: ComponentType;
  /** Reserved height in px [below lg, lg and up], measured from the real section, so nothing jumps when it loads. */
  height: [number, number];
};

/**
 * Below-the-fold section that downloads + renders when it comes within ~1.5 screens of the viewport,
 * or earlier, during the idle warm-up that starts on the first interaction (see lazySections.ts).
 * Server render and the first client render are the same empty placeholder (safe to hydrate).
 */
export function LazySection({ component: Section, height }: Props) {
  const all = useSyncExternalStore(subscribeLoadAll, isLoadAll, () => false);
  const [near, setNear] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const loaded = near || all;

  // Pause this section's looping animations (pulses, dashes, blinks) while it is off-screen.
  useEffect(() => {
    const el = wrapRef.current;
    if (!loaded || !el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => el.classList.toggle('loops-paused', !entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [loaded]);

  useEffect(() => {
    if (near || all) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return setNear(true);
    // Build ahead of the visitor while idle, so scrolling never waits on this section.
    armSectionWarmup();
    const dropWarmup = queueSectionWarmup(() => setNear(true));
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: '1200px 0px' },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      dropWarmup();
    };
  }, [near, all]);

  const vars = { '--ph-sm': `${height[0]}px`, '--ph-lg': `${height[1]}px` } as CSSProperties;
  const placeholder = (
    <div
      ref={ref}
      data-lazy-pending=""
      aria-hidden
      className="lazy-ph"
      style={vars}
    />
  );
  if (!loaded) return placeholder;
  return (
    <Suspense fallback={placeholder}>
      <div ref={wrapRef} style={vars}>
        <Section />
      </div>
    </Suspense>
  );
}
