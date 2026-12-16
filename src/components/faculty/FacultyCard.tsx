import { useRef, type CSSProperties, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { subjectLabel as labelFor, teacherCourses, type FacultyMember } from '@/data/faculty';
import { applyHref } from '@/data/courses';
import { useFinePointer } from '@/hooks/useFinePointer';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { PortraitPlaceholder } from './PortraitPlaceholder';

type FacultyCardProps = {
  member: FacultyMember;
  headingLevel?: 'h2' | 'h3';
  /** Eager-load above-the-fold portraits (homepage preview / first grid row). */
  priority?: boolean;
  /** Opens the faculty profile panel. */
  onOpen?: () => void;
  /** Show the small Apply now link under the card (default true). */
  showApply?: boolean;
};

type PortraitFrameVars = CSSProperties & {
  '--img-scale': number;
  '--img-x': string;
  '--img-y': string;
};

type GlowVars = CSSProperties & {
  '--mx': string;
  '--my': string;
  '--glow-o': string;
};

/** "/faculty/A B.webp?v=1" -> 360w / 560w variants + the original (≈720w). Spaces must be encoded inside srcset. */
function facultySrcSet(src: string) {
  const m = src.match(/^(.*)\.webp(\?.*)?$/);
  if (!m) return undefined;
  const [, base, q = ''] = m;
  return `${encodeURI(base)}-360.webp${q} 360w, ${encodeURI(base)}-560.webp${q} 560w, ${encodeURI(src)} 720w`;
}

export function FacultyCard({
  member,
  headingLevel = 'h2',
  priority = false,
  onOpen,
  showApply = true,
}: FacultyCardProps) {
  const Heading = headingLevel;
  const subjectLabel = labelFor(member);
  const firstCourse = teacherCourses(member)[0];
  const frame = member.frame;
  const fine = useFinePointer();
  const reduce = usePrefersReducedMotion();
  const cardRef = useRef<HTMLButtonElement>(null);

  const portraitStyle: PortraitFrameVars = {
    '--img-scale': frame?.scale ?? 1.12,
    '--img-x': frame?.x ?? '0%',
    '--img-y': frame?.y ?? '0%',
  };

  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (reduce || !fine) return;
    const el = cardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.willChange = 'transform';
    // Same tilt as skh-demo FacultyGrid: ±3.5° X, ±4° Y, 2px lift.
    el.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateY(-2px)`;
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
    el.style.setProperty('--glow-o', '1');
  };

  const onPointerLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = '';
    el.style.willChange = '';
    el.style.setProperty('--glow-o', '0');
  };

  const glowStyle: GlowVars = {
    '--mx': '50%',
    '--my': '40%',
    '--glow-o': '0',
  };

  return (
    <div className="flex h-full flex-col">
    <button
      ref={cardRef}
      type="button"
      onClick={onOpen}
      aria-haspopup={onOpen ? 'dialog' : undefined}
      onPointerMove={fine ? onPointerMove : undefined}
      onPointerLeave={fine ? onPointerLeave : undefined}
      onPointerCancel={fine ? onPointerLeave : undefined}
      style={glowStyle}
      className="faculty-card group relative flex h-full min-w-0 w-full flex-col overflow-hidden rounded-[1rem] border border-charcoal-900/10 bg-white/90 p-2 text-left touch-manipulation dark:border-white/10 dark:bg-charcoal-900/90 sm:rounded-[1.1rem] sm:p-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
    >
      <div className="faculty-card-glow pointer-events-none absolute inset-0" aria-hidden />
      <div className="faculty-card-border pointer-events-none absolute inset-0 rounded-[inherit]" aria-hidden />

      <div className="faculty-portrait-stage relative z-[1] overflow-hidden rounded-[0.7rem] sm:rounded-[0.85rem]">
        {member.image ? (
          <img
            src={member.image}
            srcSet={facultySrcSet(member.image)}
            alt={`Portrait of ${member.name}`}
            className="faculty-portrait-img"
            style={portraitStyle}
            width={900}
            height={1200}
            sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 46vw"
            loading={priority ? 'eager' : 'lazy'}
            {...({ fetchpriority: priority ? 'high' : 'auto' } as Record<string, string>)}
            decoding="async"
            draggable={false}
          />
        ) : (
          <PortraitPlaceholder name={member.name} />
        )}
        <div className="absolute left-2 top-2 z-[2] rounded-md bg-white/95 px-2 py-1 text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-crimson shadow-sm opacity-100 transition-opacity duration-300 dark:bg-charcoal-900/90 sm:opacity-0 sm:[@media(hover:hover)]:group-hover:opacity-100">
          View →
        </div>
        <span className="faculty-card-accent absolute inset-x-0 bottom-0 z-[2] h-[2px] origin-left scale-x-0 bg-crimson" />
      </div>

      <div className="relative z-[1] flex min-h-[4.25rem] flex-1 flex-col px-0.5 pb-1 pt-2.5 sm:min-h-[5rem] sm:px-1 sm:pb-1.5 sm:pt-3.5">
        <Heading className="font-display text-[0.88rem] font-semibold leading-snug tracking-[-0.02em] text-charcoal-900 dark:text-white sm:text-[1.05rem] lg:text-[1.15rem]">
          {member.name}
        </Heading>
        <p
          className={`mt-1 line-clamp-2 text-[0.75rem] leading-snug sm:text-[0.82rem] ${
            member.subjects.length
              ? 'text-charcoal-600 dark:text-charcoal-300'
              : 'text-charcoal-600 dark:text-charcoal-400'
          }`}
        >
          {subjectLabel}
        </p>
        {member.levels.length ? (
          <p className="mt-auto pt-1.5 text-[0.75rem] font-medium uppercase tracking-[0.08em] text-charcoal-400 dark:text-charcoal-400 sm:pt-2 sm:text-[0.75rem]">
            {member.levels.map((l) => `${l} Level`).join(' · ')}
          </p>
        ) : null}
      </div>
    </button>
    {showApply && (
      <Link
        to={applyHref({ level: firstCourse?.level, subject: firstCourse?.subject, teacher: member.slug })}
        className="hover-red mt-2 inline-flex min-h-9 items-center justify-center self-start rounded-full border border-crimson-600/30 bg-white px-3.5 text-[0.75rem] font-semibold text-crimson-700 dark:bg-charcoal-900 dark:text-crimson-200"
      >
        Apply now<span className="sr-only"> with {member.name}</span>
      </Link>
    )}
    </div>
  );
}
