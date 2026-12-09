import { Suspense, useEffect, useRef, useState, useSyncExternalStore, type ComponentType, type CSSProperties } from 'react';
import { isLoadAll, subscribeLoadAll } from '@/lib/lazySections';

type Props = {
  /** A React.lazy() component. */
  component: ComponentType;
  /** Reserved height in px [below lg, lg and up], measured from the real section, so nothing jumps when it loads. */
  height: [number, number];
  /** content-visibility: auto once loaded. Off for sections that render position:fixed overlays inside them. */
  cv?: boolean;
};

/**
 * Below-the-fold section that downloads + renders only when it comes within ~1.5 screens of the viewport.
 * Server render and the first client render are the same empty placeholder (safe to hydrate).
 */
export function LazySection({ component: Section, height, cv = true }: Props) {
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
    return () => io.disconnect();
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
      <div ref={wrapRef} className={cv ? 'lazy-cv' : undefined} style={vars}>
        <Section />
      </div>
    </Suspense>
  );
}
