import type { CSSProperties } from 'react';
import type { FacultyMember } from '@/data/faculty';

type FacultyCardProps = {
  member: FacultyMember;
  headingLevel?: 'h2' | 'h3';
};

type PortraitFrameVars = CSSProperties & {
  '--img-scale': number;
  '--img-x': string;
  '--img-y': string;
};

export function FacultyCard({ member, headingLevel = 'h2' }: FacultyCardProps) {
  const Heading = headingLevel;
  const subjectLabel = member.subject || 'Subject specialisation to be published';
  const frame = member.frame;
  const portraitStyle: PortraitFrameVars = {
    '--img-scale': frame?.scale ?? 1.12,
    '--img-x': frame?.x ?? '0%',
    '--img-y': frame?.y ?? '0%',
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1rem] border border-charcoal-900/10 bg-white/80 p-2.5 shadow-[0_20px_50px_-42px_rgba(16,20,24,0.45)] transition-[transform,border-color,box-shadow] duration-500 ease-premium motion-safe:hover:-translate-y-1.5 motion-safe:hover:border-crimson/35 motion-safe:hover:shadow-[0_24px_70px_-42px_rgba(237,41,71,0.28)] dark:border-white/10 dark:bg-charcoal-900/85 sm:rounded-[1.1rem] sm:p-3">
      <div className="faculty-portrait-stage">
        <img
          src={member.image}
          alt={`Portrait of ${member.name}`}
          className="faculty-portrait-img"
          style={portraitStyle}
          loading="lazy"
          decoding="async"
        />
        <span className="absolute inset-x-0 bottom-0 z-[2] h-[2px] origin-left scale-x-0 bg-crimson transition-transform duration-500 ease-premium group-hover:scale-x-100" />
      </div>
      <div className="flex min-h-[4.75rem] flex-1 flex-col px-0.5 pb-1.5 pt-3 sm:min-h-[5.25rem] sm:px-1 sm:pb-2 sm:pt-4">
        <Heading className="font-display text-[0.95rem] font-semibold leading-snug tracking-[-0.02em] text-charcoal-900 dark:text-white sm:text-[1.05rem] lg:text-[1.2rem]">
          {member.name}
        </Heading>
        <p
          className={`mt-1 line-clamp-2 text-[0.75rem] leading-snug sm:text-[0.82rem] ${
            member.subject
              ? 'text-charcoal-500 dark:text-charcoal-300'
              : 'text-charcoal-400 dark:text-charcoal-400'
          }`}
        >
          {subjectLabel}
        </p>
        {member.levels?.length ? (
          <p className="mt-auto pt-2 text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-charcoal-400 dark:text-charcoal-400">
            {member.levels.join(' · ')}
          </p>
        ) : null}
      </div>
    </article>
  );
}
