import type { CSSProperties, ReactNode } from 'react';
import { CheckCircle2, Clock, Download, FileText, Timer } from 'lucide-react';
import { SESSION_LABEL, fileCode, formatDuration, isLinked, type Paper } from '@/lib/pastPapers';
import { FileLink, focusRing, pill } from './shared';
import { useOpenPaper } from './viewerContext';

type Common = { paper: Paper; done: boolean; onToggleDone: (done: boolean) => void; onTimed?: (paper: Paper) => void; showSubject?: boolean };

/** Three stacked sheets (CSS only); the top sheet shows the file code and paper number. */
function PaperStack({ paper }: { paper: Paper }) {
  return (
    <div aria-hidden className="paper-stack relative mx-auto h-40 w-32 shrink-0 sm:h-44 sm:w-36">
      <span className="absolute inset-0 rotate-[-8deg] rounded-xl border border-charcoal-900/10 bg-white/70 shadow-sm dark:border-white/10 dark:bg-charcoal-700/70" />
      <span className="absolute inset-0 rotate-[5deg] rounded-xl border border-charcoal-900/10 bg-white/85 shadow-sm dark:border-white/10 dark:bg-charcoal-700/85" />
      <span className="paper-top absolute inset-0 flex flex-col rounded-xl border border-charcoal-900/10 bg-white p-3 shadow-[0_18px_40px_-20px_rgba(16,20,24,0.5)] dark:border-white/15 dark:bg-charcoal-800">
        <span className="h-1.5 w-10 rounded-full bg-crimson-600" />
        <span className="mt-3 text-[0.75rem] font-semibold tracking-[0.08em] text-charcoal-600 dark:text-charcoal-300">{fileCode(paper)}</span>
        <span className="mt-0.5 font-display text-xl font-bold text-charcoal-900 dark:text-white">Paper {paper.paper}</span>
        <span className="mt-auto space-y-1.5">
          {[90, 75, 82, 60].map((w) => (
            <span key={w} className="block h-1 rounded-full bg-charcoal-900/10 dark:bg-white/15" style={{ width: `${w}%` }} />
          ))}
        </span>
      </span>
    </div>
  );
}

function DoneToggle({ paper, done, onToggleDone, compact }: Omit<Common, 'onTimed'> & { compact?: boolean }) {
  return (
    <label className={`inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-xl has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-crimson ${compact ? '' : 'px-2'}`}>
      <input
        type="checkbox"
        checked={done}
        onChange={(e) => onToggleDone(e.target.checked)}
        aria-label={`Mark ${fileCode(paper)} as done`}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className={`grid h-6 w-6 place-items-center rounded-full border-2 transition-colors ${done ? 'border-crimson-600 bg-crimson-600 text-white' : 'border-charcoal-900/30 dark:border-white/35'}`}
      >
        {done && <CheckCircle2 className="h-4 w-4" strokeWidth={2.5} />}
      </span>
      {!compact && <span className="text-[0.875rem] font-medium text-charcoal-700 dark:text-charcoal-200">{done ? 'Done' : 'Mark as done'}</span>}
    </label>
  );
}

function TimedButton({ paper, onTimed, className, children }: { paper: Paper; onTimed?: (p: Paper) => void; className: string; children: ReactNode }) {
  // Enabled in phase 3 (timed attempt modal). Until then it explains itself instead of doing nothing.
  const ready = Boolean(onTimed) && isLinked(paper.qpUrl);
  return (
    <button
      type="button"
      onClick={ready ? () => onTimed?.(paper) : undefined}
      disabled={!ready}
      aria-label={`Timed attempt for ${fileCode(paper)}${ready ? '' : ' — not available yet'}`}
      title={ready ? 'Timed attempt' : 'Not available yet'}
      className={`${className} ${ready ? '' : 'cursor-not-allowed opacity-45'}`}
    >
      {children}
    </button>
  );
}

const btnPrimary = `inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-crimson-600 px-5 text-[0.875rem] font-semibold text-white transition-colors hover:bg-crimson-700 ${focusRing}`;
const btnOutline = `inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-charcoal-900/15 px-5 text-[0.875rem] font-semibold text-charcoal-900 transition-colors hover:border-crimson/50 dark:border-white/15 dark:text-white ${focusRing}`;

export function FeaturedPaper({ paper, done, onToggleDone, onTimed, showSubject }: Common) {
  const duration = formatDuration(paper.durationMin);
  const view = useOpenPaper();
  return (
    <article aria-labelledby="featured-title" className="feat-card relative overflow-hidden rounded-[1.25rem] border border-charcoal-900/10 bg-gradient-to-br from-white to-white/60 p-5 dark:border-white/10 dark:from-charcoal-800/90 dark:to-charcoal-900/60 sm:p-6">
      <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-crimson/15 blur-3xl" />
      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
        <PaperStack paper={paper} />
        <div className="min-w-0 flex-1">
          <p className="label-caps text-crimson-600 dark:text-crimson-400">
            Latest · {SESSION_LABEL[paper.session]} {paper.year}
          </p>
          <h3 id="featured-title" className="mt-2 font-display text-2xl font-bold tracking-tight text-charcoal-900 dark:text-white sm:text-3xl">
            {paper.title ?? `Paper ${paper.paper}`}{' '}
            {paper.topicLabel && <span className="font-serif font-normal italic text-charcoal-700 dark:text-charcoal-200">{paper.topicLabel}</span>}
          </h3>
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Paper details">
            {showSubject && <li className={`${pill} border-crimson/30 text-crimson-700 dark:text-crimson-300`}>{paper.subject}</li>}
            {duration && (
              <li className={pill}>
                <Clock className="h-3.5 w-3.5" aria-hidden /> {duration}
              </li>
            )}
            {paper.marks && <li className={pill}>{paper.marks} marks</li>}
            <li className={pill}>{fileCode(paper)}</li>
          </ul>
          <div className="mt-5 flex flex-wrap gap-2">
            <FileLink url={paper.qpUrl} label={`Open question paper ${fileCode(paper)}`} className={btnPrimary} onOpen={view ? () => view(paper, 'qp') : undefined}>
              <FileText className="h-4 w-4" aria-hidden /> Open paper
            </FileLink>
            <FileLink url={paper.msUrl} label={`Mark scheme for ${fileCode(paper)}`} className={btnOutline} onOpen={view ? () => view(paper, 'ms') : undefined}>
              Mark scheme
            </FileLink>
            <TimedButton paper={paper} onTimed={onTimed} className={btnOutline}>
              <Timer className="h-4 w-4" aria-hidden /> Timed attempt
            </TimedButton>
          </div>
          <div className="mt-3">
            <DoneToggle paper={paper} done={done} onToggleDone={onToggleDone} />
          </div>
        </div>
      </div>
    </article>
  );
}

const iconBtn = `grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-charcoal-900/10 text-[0.75rem] font-bold text-charcoal-800 transition-colors hover:border-crimson/50 hover:text-crimson-700 dark:border-white/10 dark:text-charcoal-100 dark:hover:text-crimson-300 ${focusRing}`;

export function PaperRow({ paper, done, onToggleDone, onTimed, showSubject, index = 0 }: Common & { index?: number }) {
  const duration = formatDuration(paper.durationMin);
  const code = fileCode(paper);
  const view = useOpenPaper();
  return (
    <li
      style={{ '--i': index } as CSSProperties}
      className={`paper-row group grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-3 rounded-2xl border p-3 transition-[transform,border-color,box-shadow,background-color] duration-300 motion-safe:hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-28px_rgba(237,41,71,0.6)] sm:grid-cols-[auto_auto_1fr_auto] sm:p-4 ${
        done ? 'border-crimson/25 bg-crimson/[0.04]' : 'border-charcoal-900/10 bg-white/60 hover:border-crimson/35 dark:border-white/10 dark:bg-charcoal-800/40'
      }`}
    >
      <DoneToggle paper={paper} done={done} onToggleDone={onToggleDone} compact />
      <div className="flex min-w-0 items-center gap-3 sm:contents">
        {/* PDF-style icon with the paper number */}
        <span aria-hidden className="relative grid h-12 w-10 shrink-0 place-items-end rounded-md border border-charcoal-900/15 bg-white pb-1 dark:border-white/15 dark:bg-charcoal-900">
          <span className="absolute right-0 top-0 h-3 w-3 rounded-bl-md border-b border-l border-charcoal-900/15 bg-charcoal-900/[0.05] dark:border-white/15 dark:bg-white/10" />
          <span className="absolute left-1 top-1.5 h-1.5 w-5 rounded-sm bg-crimson-600" />
          <span className="w-full text-center text-[0.8125rem] font-bold text-charcoal-900 dark:text-white">P{paper.paper}</span>
        </span>
        <div className="min-w-0">
          <h4 className="font-semibold sm:truncate text-charcoal-900 dark:text-white">
            {paper.title ?? `Paper ${paper.paper}`} {paper.topicLabel && <span className="font-serif font-normal italic text-charcoal-700 dark:text-charcoal-200">{paper.topicLabel}</span>}
          </h4>
          <p className="mt-0.5 text-[0.8125rem] text-charcoal-600 dark:text-charcoal-300">
            {SESSION_LABEL[paper.session]} {paper.year} · {code}
          </p>
          <p className="mt-1.5 flex flex-wrap gap-1.5">
            {showSubject && <span className={`${pill} border-crimson/30 text-crimson-700 dark:text-crimson-300`}>{paper.subject}</span>}
            {duration && <span className={pill}>{duration}</span>}
            {paper.marks && <span className={pill}>{paper.marks} marks</span>}
          </p>
        </div>
      </div>
      <div className="col-span-2 flex flex-wrap justify-end gap-1.5 sm:col-span-1">
        <FileLink url={paper.qpUrl} label={`Question paper ${code}`} className={iconBtn} onOpen={view ? () => view(paper, 'qp') : undefined}>
          QP
        </FileLink>
        <FileLink url={paper.msUrl} label={`Mark scheme ${code}`} className={iconBtn} onOpen={view ? () => view(paper, 'ms') : undefined}>
          MS
        </FileLink>
        <TimedButton paper={paper} onTimed={onTimed} className={iconBtn}>
          <Timer className="h-4 w-4" aria-hidden />
        </TimedButton>
        <FileLink url={paper.downloadUrl ?? paper.qpUrl} label={`Download ${code}`} className={iconBtn} download>
          <Download className="h-4 w-4" aria-hidden />
        </FileLink>
      </div>
    </li>
  );
}
