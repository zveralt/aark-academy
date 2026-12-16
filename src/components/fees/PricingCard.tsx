import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Check, Clock } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { discounts, feesCopy as copy, packagesNote, registrationFee, type FeePlan, type LevelFacts, type SubjectFee } from '@/data/fees';
import type { LevelId, ModeId, PlanId } from '@/data/registration';
import { whatsappHref } from '@/data/contact';
import { feeExample, formatPKR, formatRsRange, registerHref, savingPercent, sessionTotal } from '@/lib/fees';
import { focusRing, glassCard } from './styles';
import { prefersReducedMotion, useRegisterJump } from './useRegisterJump';

/** Animates between numbers with rAF (text only, no layout work); instant under reduced motion. */
function useCountUp(target: number | null, ms = 650) {
  const [value, setValue] = useState(target);
  const current = useRef(target);
  useEffect(() => {
    const from = current.current;
    if (target === null || from === null || from === target || prefersReducedMotion()) {
      current.current = target;
      setValue(target);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - t0) / ms, 1);
      const v = Math.round(from + (target - from) * (1 - (1 - p) ** 3));
      current.current = v;
      setValue(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return value;
}

type Props = {
  levelId: LevelId;
  levelLabel: string;
  modes: ModeId[];
  mode: ModeId;
  onModeChange: (m: ModeId) => void;
  plan: FeePlan | undefined;
  /** Per-subject fees; when set they replace the monthly plan. */
  subjectFees?: SubjectFee[];
  facts: LevelFacts | undefined;
  included: string[];
  /** Level name for the worked example, e.g. "O Level" or "AS Level". */
  levelName: string;
};

export function PricingCard({ levelId, levelLabel, modes, mode, onModeChange, plan, subjectFees, facts, included, levelName }: Props) {
  const example = feeExample(levelName, subjectFees, registrationFee);
  const uid = useId();
  const jump = useRegisterJump();
  const [wantSession, setWantSession] = useState(false);

  const total = sessionTotal(plan);
  const saving = savingPercent(plan);
  const isSession = wantSession && total !== null;
  const planId: PlanId = isSession ? 'session' : 'monthly';
  const shown = useCountUp(plan?.monthly ? (isSession ? total : plan.monthly) : null);
  const finalText = formatPKR(isSession ? total : plan?.monthly);
  const months = plan?.sessionMonths;

  const factItems = [
    facts?.classesPerWeek || facts?.classMinutes
      ? {
          icon: Clock,
          label: 'Classes',
          value: [
            facts.classesPerWeek ? `${facts.classesPerWeek}× a week` : null,
            facts.classMinutes ? `${facts.classMinutes} min each` : null,
          ]
            .filter(Boolean)
            .join(' · '),
        }
      : null,
    facts?.covers ? { icon: BookOpen, label: 'Covers', value: facts.covers } : null,
  ].filter((f): f is NonNullable<typeof f> => f !== null);

  const href = registerHref({ level: levelId, mode, plan: subjectFees ? undefined : planId });

  return (
    <div className={`${glassCard} overflow-hidden`}>
      {/* soft accent glow, top corner */}
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-crimson-600/25 blur-3xl dark:bg-crimson-600/30" />

      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {modes.length > 1 ? (
            <fieldset className="inline-flex rounded-full border border-charcoal-900/10 bg-charcoal-900/[0.04] p-1 dark:border-white/10 dark:bg-white/[0.05]">
              <legend className="sr-only">Study mode</legend>
              {modes.map((m) => (
                <label
                  key={m}
                  className={`relative inline-flex min-h-11 cursor-pointer items-center rounded-full px-4 text-[0.875rem] font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-crimson ${
                    mode === m ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900' : 'text-charcoal-700 dark:text-charcoal-200'
                  }`}
                >
                  <input type="radio" name={`${uid}-mode`} value={m} checked={mode === m} onChange={() => onModeChange(m)} className="sr-only" />
                  {m === 'online' ? 'Online' : 'On campus'}
                </label>
              ))}
            </fieldset>
          ) : (
            <span className="inline-flex min-h-11 items-center rounded-full border border-charcoal-900/10 px-4 text-[0.875rem] font-semibold text-charcoal-800 dark:border-white/10 dark:text-charcoal-100">
              {mode === 'online' ? 'Online' : 'On campus'}
            </span>
          )}

          {total !== null && (
            <button
              type="button"
              role="switch"
              aria-checked={isSession}
              onClick={() => setWantSession((v) => !v)}
              className={`inline-flex min-h-11 items-center gap-2.5 rounded-full pr-1 text-[0.875rem] font-semibold text-charcoal-800 dark:text-charcoal-100 ${focusRing}`}
            >
              <span
                aria-hidden
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ${isSession ? 'bg-crimson-600' : 'bg-charcoal-900/20 dark:bg-white/20'}`}
              >
                <span
                  className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-300 motion-reduce:transition-none ${isSession ? 'translate-x-5' : ''}`}
                />
              </span>
              Full session
              {saving !== null && (
                <span className="rounded-full bg-crimson-600/10 px-2 py-0.5 text-[0.75rem] font-bold text-crimson-700 dark:bg-crimson-500/15 dark:text-crimson-300">
                  save {saving}%
                </span>
              )}
            </button>
          )}
        </div>

        <h3 className="mt-7 text-[0.8125rem] font-semibold uppercase tracking-[0.14em] text-charcoal-600 dark:text-charcoal-300">
          {subjectFees ? `${levelLabel} fees · ${copy.perSubject}` : `${levelLabel} fee`}
        </h3>
        <div className="mt-2" aria-live="polite">
          {subjectFees?.length === 1 ? (
            <>
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-display text-[2.5rem] font-extrabold leading-none tracking-tight tabular-nums text-charcoal-900 dark:text-white sm:text-[2.75rem]">
                  {formatRsRange(subjectFees[0].min, subjectFees[0].max)}
                </span>
                <span className="text-[0.9375rem] text-charcoal-600 dark:text-charcoal-300">/ {copy.perSubject}</span>
              </p>
              {subjectFees[0].subjects.length > 0 && <ul aria-label="Subjects" className="mt-4 flex flex-wrap gap-2">
                {subjectFees[0].subjects.map((s) => (
                  <li key={s} className="rounded-full border border-charcoal-900/10 bg-charcoal-900/[0.03] px-3 py-1 text-[0.875rem] font-medium text-charcoal-800 dark:border-white/10 dark:bg-white/[0.05] dark:text-charcoal-100">
                    {s}
                  </li>
                ))}
              </ul>}
            </>
          ) : subjectFees?.length ? (
            <dl className="mt-3 divide-y divide-charcoal-900/10 dark:divide-white/10">
              {subjectFees.map((f) => (
                <div key={f.subjects.join()} className="flex items-baseline justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <dt className="text-[1rem] font-medium text-charcoal-800 dark:text-charcoal-100">{f.subjects.join(', ')}</dt>
                  <dd className="whitespace-nowrap font-display text-[1.375rem] font-bold tracking-tight tabular-nums text-charcoal-900 dark:text-white">
                    {formatRsRange(f.min, f.max)}
                  </dd>
                </div>
              ))}
            </dl>
          ) : shown !== null && finalText ? (
            <>
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span aria-hidden className="font-display text-[2.75rem] font-extrabold leading-none tracking-tight tabular-nums text-charcoal-900 dark:text-white sm:text-5xl">
                  {formatPKR(shown)}
                </span>
                <span className="sr-only">{finalText}</span>
                <span className="text-[0.9375rem] text-charcoal-600 dark:text-charcoal-300">{isSession ? `/ full ${months}-month session` : '/ month'}</span>
              </p>
              {total !== null && months && (
                <p className="mt-3 text-[0.9375rem] text-charcoal-700 dark:text-charcoal-200">
                  {isSession ? (
                    <>
                      Instead of <span className="tabular-nums">{formatPKR(plan!.monthly! * months)}</span> paid monthly over {months} months
                    </>
                  ) : (
                    <>
                      or <span className="font-semibold text-charcoal-900 dark:text-white tabular-nums">{formatPKR(total)}</span> for the full {months}-month session
                    </>
                  )}
                </p>
              )}
            </>
          ) : (
            <p className="font-display text-3xl font-bold tracking-tight text-charcoal-900 dark:text-white">{copy.feeTba}</p>
          )}
        </div>

        <div className="mt-6 rounded-2xl border border-charcoal-900/10 bg-charcoal-900/[0.025] p-4 dark:border-white/10 dark:bg-white/[0.04]">
          <h4 className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-charcoal-600 dark:text-charcoal-300">What you pay</h4>
          <ul className="mt-2.5 space-y-1.5 text-[0.9375rem] text-charcoal-800 dark:text-charcoal-100">
            <li>+ {formatRsRange(registrationFee)} one-time registration</li>
            {discounts.map((d) => (
              <li key={d.label}>{d.label}</li>
            ))}
            <li>
              <a
                href={whatsappHref(packagesNote.whatsappText)}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-crimson-700 underline underline-offset-4 hover:text-crimson-800 dark:text-crimson-300"
              >
                {packagesNote.label}
              </a>
            </li>
          </ul>
          {example && (
            <p className="mt-3 text-[0.875rem] font-semibold text-charcoal-900 dark:text-white">
              Example: <span className="tabular-nums">{example.text}</span>
            </p>
          )}
        </div>

        {factItems.length > 0 && (
          <dl className={`mt-6 grid gap-3 ${factItems.length > 1 ? 'sm:grid-cols-2' : ''}`}>
            {factItems.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex gap-3 rounded-2xl border border-crimson-600/15 bg-crimson-600/[0.05] p-4 dark:border-crimson-400/15 dark:bg-crimson-500/[0.08]">
                <Icon aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-crimson-600 dark:text-crimson-300" />
                <div className="min-w-0">
                  <dt className="text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-charcoal-600 dark:text-charcoal-300">{label}</dt>
                  <dd className="mt-0.5 text-[0.9375rem] font-semibold text-charcoal-900 dark:text-white">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
        )}

        {included.length > 0 && (
          <>
            <h4 className="sr-only">Included</h4>
            <ul className="mt-6 grid gap-x-6 gap-y-2.5 border-t border-charcoal-900/10 pt-5 dark:border-white/10 sm:grid-cols-2">
              {included.map((item) => (
                <li key={item} className="flex gap-2.5 text-[0.9375rem] text-charcoal-800 dark:text-charcoal-100">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-crimson-600 dark:text-crimson-300" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="mt-7 flex flex-col gap-2">
          <Button
            type="button"
            className="w-full"
            icon={<ArrowRight aria-hidden className="h-4 w-4 transition-transform duration-500 motion-safe:group-hover:translate-x-0.5" />}
            onClick={() => jump(href)}
          >
            Register now
          </Button>
          <Link
            to={copy.customPlanHref}
            className={`inline-flex min-h-11 items-center justify-center rounded-full text-[0.875rem] font-medium text-charcoal-700 underline-offset-4 hover:text-charcoal-900 hover:underline dark:text-charcoal-200 dark:hover:text-white ${focusRing}`}
          >
            {copy.customPlanLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}
