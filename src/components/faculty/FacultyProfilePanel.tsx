import { useEffect, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { LEVEL_LABEL, subjectLabel as labelFor, teacherCourses, type FacultyLevel, type FacultyMember } from '@/data/faculty';
import { applyHref, courseFor } from '@/data/courses';
import { resolveFacultyProfile } from '@/data/facultyProfiles';
import { PortraitPlaceholder } from './PortraitPlaceholder';

type FacultyProfilePanelProps = {
  member: FacultyMember;
  onClose: () => void;
};

function useCountUp(target: number, durationMs = 1400, start = true) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!start) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / durationMs);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs, start]);
  return value;
}

/**
 * Short labels so the course buttons and Apply now fit on one line (the subject is in the header):
 * one course → "View course"; otherwise one button per level: "O Level course" / "A Level course",
 * or "O Level courses" (→ that level's course list) when a teacher has several at the same level.
 */
function courseButtons(taught: { level: FacultyLevel; subject: string }[]) {
  const courses = taught.flatMap(({ level, subject }) => {
    const course = courseFor(level, subject);
    return course ? [{ level, href: course.href }] : [];
  });
  if (courses.length === 1) return [{ href: courses[0].href, label: 'View course', teacherParam: true }];
  const levels = [...new Set(courses.map((c) => c.level))];
  return levels.map((level) => {
    const atLevel = courses.filter((c) => c.level === level);
    return atLevel.length === 1
      ? { href: atLevel[0].href, label: `${LEVEL_LABEL[level]} course`, teacherParam: true }
      : { href: `/courses?level=${level === 'O' ? 'o-level' : 'a-level'}`, label: `${LEVEL_LABEL[level]} courses`, teacherParam: false };
  });
}

export function FacultyProfilePanel({ member, onClose }: FacultyProfilePanelProps) {
  const reduce = useReducedMotion();
  const profile = resolveFacultyProfile(member.id, {
    introduction: member.introduction,
    teachingApproach: member.teachingApproach,
    levels: member.levels.map((l) => `${l}-Level`),
  });
  const taught = teacherCourses(member);
  const courseLinks = courseButtons(taught);
  const yearsTarget = profile.years ?? 0;
  const credTarget = profile.credentials?.length ?? 0;
  const years = useCountUp(yearsTarget, 1100, Boolean(profile.years));
  const credCount = useCountUp(credTarget, 1000, credTarget > 0);
  const progress = profile.years ? Math.min(100, Math.round((profile.years / 20) * 100)) : undefined;
  const subjectLabel = labelFor(member);
  const levelsLabel = (profile.levels || []).join(' · ');

  const enter = reduce
    ? undefined
    : { initial: { opacity: 0, y: 24, scale: 0.97 }, animate: { opacity: 1, y: 0, scale: 1 } };

  return (
    <motion.div
      key={member.id}
      role="dialog"
      aria-modal="true"
      aria-labelledby={`faculty-profile-title-${member.id}`}
      initial={enter?.initial}
      animate={enter?.animate ?? { opacity: 1 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.97 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-[80] flex items-end justify-center p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:items-center sm:p-6"
    >
      <button
        type="button"
        className="absolute inset-0 cursor-default bg-charcoal-950/50 md:bg-charcoal-950/40 md:backdrop-blur-[3px]"
        aria-label="Close profile"
        onClick={onClose}
      />

      <div className="relative w-full max-w-4xl max-h-[min(92dvh,100%)] overflow-x-hidden overflow-y-auto rounded-[1.35rem] border border-charcoal-900/10 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_40px_120px_-30px_rgba(237,41,71,0.35),inset_0_1px_0_rgba(237,41,71,0.08)] [scrollbar-width:none] [-ms-overflow-style:none] dark:border-white/10 dark:bg-charcoal-900 dark:shadow-[0_40px_120px_-30px_rgba(237,41,71,0.28),inset_0_1px_0_rgba(237,41,71,0.1)] md:overflow-hidden md:pb-0 [&::-webkit-scrollbar]:hidden">
        <div className="pointer-events-none absolute -left-24 -top-24 h-56 w-56 rounded-full bg-crimson/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-16 h-48 w-48 rounded-full bg-azure-600/10 blur-3xl" />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close profile"
          className="absolute right-4 top-4 z-20 grid h-9 w-9 place-items-center rounded-full border border-crimson/25 bg-white/90 text-crimson backdrop-blur transition duration-300 [@media(hover:hover)]:hover:rotate-90 [@media(hover:hover)]:hover:bg-crimson [@media(hover:hover)]:hover:text-white dark:bg-charcoal-900/90"
        >
          ✕
        </button>

        <div className="relative grid grid-cols-1 items-stretch md:grid-cols-[minmax(220px,260px)_minmax(0,1fr)]">
          <motion.div
            initial={reduce ? false : { opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.08, duration: 0.45 }}
            className="p-5 pb-0 md:p-6 md:pr-2"
          >
            <div className="faculty-portrait-stage relative mx-auto aspect-[3/4] w-[min(100%,15rem)] overflow-hidden rounded-2xl border border-crimson/20 shadow-[inset_0_0_0_1px_rgba(237,41,71,0.08)] md:mx-0 md:w-full">
              {member.image ? (
                <img
                  src={member.image}
                  alt={`Portrait of ${member.name}`}
                  className="faculty-portrait-img"
                  style={
                    {
                      '--img-scale': member.frame?.scale ?? 1.12,
                      '--img-x': member.frame?.x ?? '0%',
                      '--img-y': member.frame?.y ?? '0%',
                    } as CSSProperties
                  }
                  width={900}
                  height={1200}
                  sizes="260px"
                  decoding="async"
                />
              ) : (
                <PortraitPlaceholder name={member.name} />
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
              {profile.years ? (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-[linear-gradient(135deg,#ff5c63,#ED2947_55%,#b41430)] px-3 py-1 text-[0.75rem] font-semibold uppercase tracking-[0.22em] text-white shadow-[0_8px_20px_-10px_rgba(237,41,71,0.7)] md:left-3 md:translate-x-0">
                  {profile.years} yrs · Aark
                </div>
              ) : (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-[linear-gradient(135deg,#ff5c63,#ED2947_55%,#b41430)] px-3 py-1 text-[0.75rem] font-semibold uppercase tracking-[0.22em] text-white shadow-[0_8px_20px_-10px_rgba(237,41,71,0.7)] md:left-3 md:translate-x-0">
                  Aark Faculty
                </div>
              )}
            </div>
          </motion.div>

          <div className="flex min-w-0 flex-col items-center px-5 py-6 text-center sm:px-7 sm:py-7 md:items-stretch md:py-8 md:pr-14 md:text-left">
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12, duration: 0.4 }}
              className="w-full"
            >
              <p className="text-[0.75rem] font-semibold uppercase tracking-[0.28em] text-crimson">
                Lead Faculty · {subjectLabel}
              </p>
              <h3
                id={`faculty-profile-title-${member.id}`}
                className="font-display mt-2 text-[1.85rem] font-bold leading-[0.95] tracking-[-0.03em] text-charcoal-900 sm:text-4xl md:text-[2.65rem] dark:text-white"
              >
                {member.name}
              </h3>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-charcoal-500 dark:text-charcoal-300 md:mx-0">
                {profile.bio}
              </p>
              {/* background / results stay in facultyProfiles.ts but are not shown here. */}
            </motion.div>

            <div className="mt-6 grid w-full min-w-0 grid-cols-3 gap-2 sm:gap-3">
              <StatTile
                label="Years"
                value={profile.years ? years : undefined}
                display={profile.years ? undefined : '—'}
                suffix={profile.years ? '+' : undefined}
                caption="CIE coaching"
                delay={0.18}
              />
              <StatTile
                label="Focus"
                value={credTarget > 0 ? credCount : undefined}
                display={credTarget > 0 ? undefined : '—'}
                caption="Specialisms"
                delay={0.26}
                progress={progress}
              />
              <StatTile
                label="Papers"
                display={profile.focus || '—'}
                caption={levelsLabel || 'Cambridge pathway'}
                delay={0.34}
              />
            </div>

            <motion.div
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.42, duration: 0.35 }}
              className="mt-6 flex w-full flex-col gap-2 min-[480px]:flex-row min-[480px]:flex-nowrap min-[480px]:justify-start min-[480px]:gap-2.5 md:max-lg:gap-2"
            >
              {courseLinks.map(({ href, label, teacherParam }) => (
                <Link
                  key={href}
                  to={teacherParam ? `${href}?teacher=${member.slug}` : href}
                  className="hover-red inline-flex items-center justify-center whitespace-nowrap rounded-full border border-crimson-600/30 bg-crimson-50 px-[18px] py-2.5 md:max-lg:px-2.5 text-[14px] font-semibold leading-tight text-crimson-700 dark:border-crimson-400/30 dark:bg-crimson-500/10 dark:text-crimson-200"
                >
                  {label}
                </Link>
              ))}
              <Link
                to={applyHref({ level: taught[0]?.level, subject: taught[0]?.subject, teacher: member.slug })}
                className="btn-red inline-flex items-center justify-center whitespace-nowrap rounded-full px-[18px] py-2.5 md:max-lg:px-2.5 text-[14px] font-semibold leading-tight shadow-[0_10px_24px_-12px_rgba(237,41,71,0.7)]"
              >
                Apply now
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function StatTile({
  label,
  value,
  display,
  suffix,
  caption,
  delay,
  progress,
}: {
  label: string;
  value?: number;
  display?: string;
  suffix?: string;
  caption: string;
  delay: number;
  progress?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="min-w-0 overflow-hidden rounded-2xl border border-charcoal-900/8 bg-offwhite/80 px-2.5 py-3 text-center dark:border-white/10 dark:bg-charcoal-950/60 sm:px-3.5 sm:py-4 md:text-left"
    >
      <div className="text-[0.75rem] font-semibold uppercase tracking-[0.22em] text-crimson">{label}</div>
      <div className="mt-1.5 flex min-w-0 items-baseline justify-center gap-0.5 md:justify-start">
        {display ? (
          <span className="font-display block truncate text-xl font-bold leading-none tracking-tight text-charcoal-900 sm:text-2xl dark:text-white">
            {display}
          </span>
        ) : (
          <>
            <span className="font-display text-3xl font-bold leading-none tracking-tight text-charcoal-900 tabular-nums sm:text-4xl dark:text-white">
              {value}
            </span>
            {suffix ? <span className="font-display text-xl font-semibold text-crimson">{suffix}</span> : null}
          </>
        )}
      </div>
      {progress !== undefined && (
        <div className="mt-2.5 h-0.5 overflow-hidden rounded-full bg-crimson/10">
          <motion.div
            initial={reduce ? false : { width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: delay + 0.05 }}
            className="h-full rounded-full bg-gradient-to-r from-crimson to-crimson-400"
          />
        </div>
      )}
      <p className="mt-1.5 truncate text-[0.75rem] leading-snug text-charcoal-400 sm:text-[0.75rem] dark:text-charcoal-400">
        {caption}
      </p>
    </motion.div>
  );
}

/** Mounts AnimatePresence around an optional active member. */
export function FacultyProfileOverlay({
  member,
  onClose,
}: {
  member: FacultyMember | null;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {member ? <FacultyProfilePanel key={member.id} member={member} onClose={onClose} /> : null}
    </AnimatePresence>
  );
}
