import { useEffect, useRef } from 'react';

/**
 * Fixed page-wide grid with a cursor-following glow, plus delegated
 * pointer tracking for any element marked `data-spot`. All updates go
 * through CSS custom properties, so React never re-renders on move.
 */
export function GridBackground() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // `lite` = low-end device / reduced motion (inline script in index.html): keep the static grid only.
    if (!fine || reduce || document.documentElement.classList.contains('lite')) return;

    // The lit-grid spotlight is a small moving layer. Both grids share one whole-pixel offset (--grid-x) and the
    // layer moves in whole pixels, so the lit lines land exactly on the base grid lines at any width.
    const setWidth = () => el.style.setProperty('--grid-x', `${Math.round((el.clientWidth - 80) / 2) % 80}px`);
    setWidth();
    window.addEventListener('resize', setWidth, { passive: true });

    let raf = 0;
    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 3;
    let cx = tx;
    let cy = ty;
    let spot: HTMLElement | null = null;
    let lastEvent: PointerEvent | null = null;

    const tick = () => {
      cx += (tx - cx) * 0.14;
      cy += (ty - cy) * 0.14;
      el.style.setProperty('--mouse-x', `${Math.round(cx)}px`);
      el.style.setProperty('--mouse-y', `${Math.round(cy)}px`);

      if (lastEvent) {
        const target = (lastEvent.target as Element | null)?.closest?.('[data-spot]') as HTMLElement | null;
        if (target !== spot) {
          spot?.style.setProperty('--spot-o', '0');
          spot = target;
          spot?.style.setProperty('--spot-o', '1');
        }
        if (spot) {
          const r = spot.getBoundingClientRect();
          spot.style.setProperty('--mx', `${lastEvent.clientX - r.left}px`);
          spot.style.setProperty('--my', `${lastEvent.clientY - r.top}px`);
        }
        lastEvent = null;
      }

      raf = Math.abs(tx - cx) > 0.5 || Math.abs(ty - cy) > 0.5 ? requestAnimationFrame(tick) : 0;
    };

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      lastEvent = e;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onLeave = () => {
      spot?.style.setProperty('--spot-o', '0');
      spot = null;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    el.dataset.active = 'true';
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', setWidth);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden className="grid-stage pointer-events-none fixed inset-0 z-0">
      <div className="grid-depth absolute inset-0" />
      <div className="aark-grid grid-fade absolute inset-0" />
      <div className="aark-grid-lit cursor-mask absolute left-0 top-0" />
      <div className="cursor-glow absolute left-0 top-0" />
    </div>
  );
}
