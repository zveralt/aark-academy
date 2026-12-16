import { Link } from 'react-router-dom';
import { coursePriceLabel } from '@/lib/fees';
import { ArrowUpRight } from 'lucide-react';
import { courseCardDescription } from '@/data/courseDescriptions';
import { isMayJune2027, qualificationLevels, type CatalogueCourse, type QualificationLevelId } from '@/lib/lmsCourses';

function levelLabel(id: QualificationLevelId) {
  return qualificationLevels.find((item) => item.id === id)?.label || 'Programme';
}

function formatScheduleDate(value?: string | null) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

type CourseCardProps = {
  course: CatalogueCourse;
  highlight?: boolean;
};

export function CourseCard({ course, highlight = false }: CourseCardProps) {
  const published = course.batches.filter((batch) => /published/i.test(batch.status) || !batch.status);
  const batches = published.length ? published : course.batches;
  const sessionBatches = batches.filter(isMayJune2027);
  const lead = batches[0];
  const description = courseCardDescription(course, lead?.summary);
  const badgeParts = [
    levelLabel(course.qualification),
    course.subject,
    course.syllabusCode,
  ].filter(Boolean);

  return (
    <Link
      to={`/courses/${course.slug}`}
      className={`group relative flex h-full flex-col overflow-hidden rounded-[1.35rem] border bg-charcoal-950 text-white transition-[transform,border-color,box-shadow,background-color] duration-500 ease-premium motion-safe:hover:-translate-y-1.5 ${
        highlight
          ? 'border-crimson/35 shadow-[0_0_0_1px_rgba(237,41,71,0.12),0_28px_60px_-40px_rgba(237,41,71,0.45)]'
          : 'border-white/10 shadow-[0_24px_60px_-48px_rgba(8,12,24,0.9)]'
      } motion-safe:hover:border-crimson/40 motion-safe:hover:shadow-[0_0_0_1px_rgba(237,41,71,0.18),0_32px_70px_-42px_rgba(30,77,140,0.35),0_20px_50px_-40px_rgba(237,41,71,0.35)] motion-reduce:transform-none`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(30,77,140,0.18),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(237,41,71,0.08),transparent_50%)] opacity-80 transition-opacity duration-500 group-hover:opacity-100"
      />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-crimson/50 to-transparent" />

      <div className="relative flex h-full flex-col p-6 sm:p-7">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex max-w-full items-start gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-3 py-1 sm:rounded-full">
            <span className="mt-[0.4rem] h-1.5 w-1.5 shrink-0 rounded-full bg-crimson" />
            <span className="text-[0.75rem] font-semibold uppercase leading-[1.5] tracking-[0.12em] text-white/70 [text-wrap:balance]">
              {badgeParts.join(' · ')}
            </span>
          </span>
          {sessionBatches.length > 0 && (
            <span className="inline-flex items-center rounded-full border border-azure-400/30 bg-azure-500/15 px-2.5 py-1 text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-azure-100">
              May/June 2027
            </span>
          )}
        </div>

        <h3 className="mt-5 font-display text-[1.55rem] font-semibold leading-[1.15] tracking-[-0.035em] text-white transition-colors duration-500 group-hover:text-white sm:text-[1.7rem]">
          {course.courseTitle}
        </h3>

        {description ? (
          <p className="mt-4 line-clamp-4 text-[0.9375rem] leading-relaxed text-white/65">{description}</p>
        ) : (
          <p className="mt-4 text-[0.9375rem] leading-relaxed text-white/45">
            Course overview will appear here when published for this programme.
          </p>
        )}

        <div className="mt-7 space-y-0 border-t border-white/10 pt-5 text-[0.875rem]">
          <div className="flex items-center justify-between gap-4 border-b border-white/10 py-3">
            <span className="text-white/45">Batches</span>
            <span className="font-medium tabular-nums text-white">{batches.length}</span>
          </div>
          <div className="flex items-center justify-between gap-4 border-b border-white/10 py-3">
            <span className="text-white/45">Price</span>
            <span className="inline-flex items-center rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-0.5 text-[0.75rem] font-semibold tracking-[0.04em] text-white/85">
              {coursePriceLabel(course.qualification)}
            </span>
          </div>
          {(lead?.starts || lead?.ends) && (
            <div className="flex items-center justify-between gap-4 py-3">
              <span className="text-white/45">Schedule</span>
              <span className="max-w-[62%] break-words text-right font-medium leading-snug text-white/90">
                {[formatScheduleDate(lead.starts), formatScheduleDate(lead.ends)]
                  .filter(Boolean)
                  .join(' → ')}
              </span>
            </div>
          )}
        </div>

        <span className="mt-auto inline-flex items-center gap-2 pt-7 text-[0.875rem] font-medium text-white">
          View course
          <ArrowUpRight
            className="h-4 w-4 shrink-0 transition-transform duration-500 ease-premium motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
            aria-hidden
          />
        </span>
      </div>
    </Link>
  );
}
