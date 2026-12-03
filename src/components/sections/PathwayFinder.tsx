import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, MessageCircle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  GOAL_OPTIONS,
  LEVEL_OPTIONS,
  PATHWAYS,
  SESSION_OPTIONS,
  SUBJECT_OPTIONS,
  registerHref,
  recommendPathway,
  type PathwayId,
  type QuizAnswers,
} from '@/lib/pathwayFinder';

/** TODO: set Aark's WhatsApp number in international format without "+" (e.g. "923001234567"). Link stays hidden while empty. */
const WHATSAPP_NUMBER = '';

type Draft = { level: string; session: string; subjects: string[]; goal: string };
const EMPTY: Draft = { level: '', session: '', subjects: [], goal: '' };

const STEPS = [
  { key: 'level', short: 'Level', title: 'What is your current level or class?' },
  { key: 'session', short: 'Exam session', title: 'Which exam session are you aiming for?' },
  { key: 'subjects', short: 'Subjects', title: 'Which subjects do you need?' },
  { key: 'goal', short: 'Goal', title: 'What is your main goal?' },
] as const;

/** Typographic emblem shown on the result card. */
const MARKS: Record<PathwayId, string> = {
  'o-level': 'O',
  igcse: 'IG',
  'as-a-level': 'A',
  'subject-specific': 'S',
};

const pad = (n: number) => String(n).padStart(2, '0');
const labelFor = (list: { value: string; label: string }[], value: string) => list.find((o) => o.value === value)?.label ?? '';

const focusRing =
  'outline-none focus-visible:ring-2 focus-visible:ring-crimson focus-visible:ring-offset-2 focus-visible:ring-offset-offwhite dark:focus-visible:ring-offset-charcoal-900';

/** Single-choice answer row with a letter key (A, B, C…). Native radio kept for a11y. */
function LetterOption({ letter, name, label, checked, onChange }: { letter: string; name: string; label: string; checked: boolean; onChange: () => void }) {
  return (
    <label
      className={`group flex min-h-14 cursor-pointer items-center gap-4 rounded-2xl border px-4 py-3 text-[0.9375rem] font-medium transition-[border-color,background-color,box-shadow] duration-300 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-crimson has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-offwhite dark:has-[:focus-visible]:ring-offset-charcoal-900 ${
        checked
          ? 'border-crimson/60 bg-crimson/[0.06] text-charcoal-900 shadow-[0_12px_30px_-22px_rgba(237,41,71,0.7)] dark:bg-crimson/10 dark:text-white'
          : 'border-charcoal-900/10 bg-white text-charcoal-800 hover:border-crimson/35 hover:bg-crimson/[0.02] dark:border-white/10 dark:bg-charcoal-900/60 dark:text-charcoal-100'
      }`}
    >
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      <span
        aria-hidden
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border text-[0.8125rem] font-semibold transition-colors duration-300 ${
          checked
            ? 'border-crimson-600 bg-crimson-600 text-white'
            : 'border-charcoal-900/15 text-charcoal-500 group-hover:border-crimson/40 group-hover:text-crimson-600 dark:border-white/15 dark:text-charcoal-300'
        }`}
      >
        {checked ? <Check className="h-4 w-4" strokeWidth={3} /> : letter}
      </span>
      <span className="flex-1">{label}</span>
    </label>
  );
}

/** Multi-choice subject chip. Native checkbox kept for a11y. */
function Chip({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <label
      className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-[0.875rem] font-medium transition-[border-color,background-color,color] duration-300 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-crimson has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-offwhite dark:has-[:focus-visible]:ring-offset-charcoal-900 ${
        checked
          ? 'border-crimson-600 bg-crimson-600 text-white'
          : 'border-charcoal-900/15 bg-white text-charcoal-800 hover:border-crimson/40 hover:text-crimson-700 dark:border-white/15 dark:bg-charcoal-900/60 dark:text-charcoal-100 dark:hover:text-white'
      }`}
    >
      <input type="checkbox" checked={checked} onChange={onChange} className="sr-only" />
      {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />}
      {label}
    </label>
  );
}

export function PathwayFinder() {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const prevStep = useRef(0);

  // Move focus to the new step's question when the step changes (not on first load).
  useEffect(() => {
    if (prevStep.current !== step) headingRef.current?.focus();
    prevStep.current = step;
  }, [step]);

  const done = step >= STEPS.length;
  const current = STEPS[Math.min(step, STEPS.length - 1)];
  const answered =
    current.key === 'subjects' ? draft.subjects.length > 0 : Boolean(draft[current.key as 'level' | 'session' | 'goal']);

  const answers = done ? (draft as QuizAnswers) : null;
  const result = answers ? recommendPathway(answers) : null;
  const applyHref = answers && result ? registerHref(answers, result.pathway) : '';
  const whatsappHref =
    WHATSAPP_NUMBER && answers && result
      ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
          `Hi Aark, the pathway finder suggested ${PATHWAYS[result.pathway].title} for me (subjects: ${answers.subjects.join(', ')}). Can you help me enrol?`,
        )}`
      : '';

  function pick(key: 'level' | 'session' | 'goal', value: string) {
    setDraft((d) => ({ ...d, [key]: value }));
  }
  function toggleSubject(subject: string) {
    setDraft((d) => ({
      ...d,
      subjects: d.subjects.includes(subject) ? d.subjects.filter((s) => s !== subject) : [...d.subjects, subject],
    }));
  }
  function restart() {
    setDraft(EMPTY);
    setStep(0);
  }

  const progress = Math.min(step, STEPS.length);

  /** The answer shown for each step in the route timeline. */
  function answerFor(key: (typeof STEPS)[number]['key']) {
    if (key === 'level') return labelFor(LEVEL_OPTIONS, draft.level);
    if (key === 'session') return labelFor(SESSION_OPTIONS, draft.session);
    if (key === 'goal') return labelFor(GOAL_OPTIONS, draft.goal);
    return draft.subjects.join(', ');
  }
  const canJumpTo = (i: number) => STEPS.slice(0, i).every((s) => Boolean(answerFor(s.key)));

  return (
    <section id="find-your-pathway" aria-labelledby="pathway-finder-heading" className="section-y">
      <div className="container-x">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <span className="eyebrow">Pathway finder</span>
            <h2 id="pathway-finder-heading" className="h-section mt-6">
              Find your <span className="accent-serif text-crimson">pathway.</span>
            </h2>
            <p className="lede mt-6 max-w-md">
              Four quick questions and we’ll suggest the Aark programme that fits your level, exam session and goals.
            </p>

            {/* Route: answers fill in as you go; answered stops jump back to that question. */}
            <nav aria-label="Your answers" className="mt-12 hidden lg:block">
              <p className="label-caps text-charcoal-500 dark:text-charcoal-400">Your route</p>
              <ol className="relative mt-6">
                {STEPS.map((s, i) => {
                  const value = answerFor(s.key);
                  const isDone = i < step;
                  const isCurrent = i === step && !done;
                  return (
                    <li key={s.key} className="relative">
                      {i < STEPS.length - 1 && (
                        <span
                          aria-hidden
                          className={`absolute left-[0.9375rem] top-[1.5625rem] h-full w-px transition-colors duration-500 ${i < step ? 'bg-crimson-600' : 'bg-charcoal-900/10 dark:bg-white/10'}`}
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => setStep(i)}
                        disabled={!canJumpTo(i) || isCurrent}
                        aria-current={isCurrent ? 'step' : undefined}
                        className={`group flex w-full items-start gap-4 rounded-xl py-2.5 pr-3 text-left disabled:cursor-default ${focusRing}`}
                      >
                        <span
                          aria-hidden
                          className={`relative z-10 grid h-[1.875rem] w-[1.875rem] shrink-0 place-items-center rounded-full border text-[0.75rem] font-semibold tabular-nums transition-colors duration-300 ${
                            isDone || done
                              ? 'border-crimson-600 bg-crimson-600 text-white'
                              : isCurrent
                                ? 'border-crimson-600 bg-offwhite text-crimson-600 ring-4 ring-crimson/10 dark:bg-charcoal-900'
                                : 'border-charcoal-900/15 bg-offwhite text-charcoal-400 dark:border-white/15 dark:bg-charcoal-900'
                          }`}
                        >
                          {isDone || done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : pad(i + 1)}
                        </span>
                        <span className="min-w-0 pt-0.5">
                          <span className={`block text-[0.8125rem] font-medium uppercase tracking-[0.12em] ${isCurrent ? 'text-crimson-600 dark:text-crimson-400' : 'text-charcoal-500 dark:text-charcoal-400'}`}>
                            {s.short}
                          </span>
                          <span
                            className={`mt-0.5 block truncate text-[0.9375rem] ${value ? 'font-medium text-charcoal-900 group-enabled:group-hover:text-crimson-700 dark:text-white' : 'text-charcoal-400 dark:text-charcoal-500'}`}
                          >
                            {value || (isCurrent ? 'Answering now…' : '—')}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </nav>
          </div>

          <div className="lg:col-span-7">
            {!done ? (
              <div className="relative overflow-clip rounded-[1.75rem] border border-charcoal-900/10 bg-white/80 p-6 shadow-[0_30px_70px_-50px_rgba(16,20,24,0.45)] backdrop-blur-sm dark:border-white/10 dark:bg-charcoal-800/50 sm:p-9">
                <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-crimson/[0.07] blur-3xl" />

                <div className="relative flex items-end justify-between gap-4">
                  <p className="font-display leading-none tracking-tight" aria-hidden>
                    <span className="text-[2.75rem] font-bold text-crimson-600 dark:text-crimson-400">{pad(step + 1)}</span>
                    <span className="ml-1 text-xl font-semibold text-charcoal-300 dark:text-charcoal-500">/ {pad(STEPS.length)}</span>
                  </p>
                  <p className="pb-1 text-[0.8125rem] font-medium uppercase tracking-[0.14em] text-charcoal-500 dark:text-charcoal-400">{current.short}</p>
                </div>
                <div
                  role="progressbar"
                  aria-label="Quiz progress"
                  aria-valuemin={0}
                  aria-valuemax={STEPS.length}
                  aria-valuenow={progress}
                  aria-valuetext={`Step ${step + 1} of ${STEPS.length}`}
                  className="relative mt-5 h-1 overflow-hidden rounded-full bg-charcoal-900/[0.07] dark:bg-white/10"
                >
                  <span
                    className="absolute inset-y-0 left-0 rounded-full bg-crimson-600 transition-[width] duration-700 ease-premium"
                    style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
                  />
                </div>

                <form
                  key={step}
                  className="pf-in relative mt-8"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (answered) setStep((s) => s + 1);
                  }}
                >
                  <fieldset>
                    <legend className="w-full">
                      <h3
                        ref={headingRef}
                        tabIndex={-1}
                        className="font-display text-2xl font-semibold tracking-tight text-charcoal-900 outline-none dark:text-white sm:text-[1.875rem] sm:leading-tight"
                      >
                        {current.title}
                      </h3>
                      {current.key === 'subjects' && (
                        <span className="mt-2 block text-[0.9375rem] text-charcoal-600 dark:text-charcoal-300">
                          Choose all that apply{draft.subjects.length ? ` · ${draft.subjects.length} selected` : '.'}
                        </span>
                      )}
                    </legend>

                    {current.key === 'subjects' ? (
                      <div className="mt-6 flex flex-wrap gap-2.5">
                        {SUBJECT_OPTIONS.map((s) => (
                          <Chip key={s} label={s} checked={draft.subjects.includes(s)} onChange={() => toggleSubject(s)} />
                        ))}
                      </div>
                    ) : (
                      <div className="mt-6 grid gap-3">
                        {(current.key === 'level' ? LEVEL_OPTIONS : current.key === 'session' ? SESSION_OPTIONS : GOAL_OPTIONS).map((o, i) => (
                          <LetterOption
                            key={o.value}
                            letter={String.fromCharCode(65 + i)}
                            name={current.key}
                            label={o.label}
                            checked={draft[current.key as 'level' | 'session' | 'goal'] === o.value}
                            onChange={() => pick(current.key as 'level' | 'session' | 'goal', o.value)}
                          />
                        ))}
                      </div>
                    )}
                  </fieldset>

                  <div className="mt-9 flex items-center justify-between gap-3 border-t border-charcoal-900/[0.07] pt-6 dark:border-white/10">
                    <button
                      type="button"
                      onClick={() => setStep((s) => s - 1)}
                      disabled={step === 0}
                      className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[0.875rem] font-medium text-charcoal-700 hover:text-charcoal-900 disabled:invisible dark:text-charcoal-200 dark:hover:text-white ${focusRing}`}
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden /> Back
                    </button>
                    <button
                      type="submit"
                      disabled={!answered}
                      className={`inline-flex min-h-12 items-center gap-2 rounded-full bg-crimson-600 px-6 text-[0.875rem] font-medium text-white shadow-[0_10px_30px_-12px_rgba(237,41,71,0.6)] transition-[background-color,opacity,box-shadow] hover:bg-crimson-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none ${focusRing}`}
                    >
                      {step === STEPS.length - 1 ? 'See my pathway' : 'Next'}
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              result &&
              answers && (
                <section
                  aria-labelledby="result-heading"
                  className="pf-in relative overflow-clip rounded-[1.75rem] border border-white/10 bg-charcoal-950 p-6 text-white shadow-[0_40px_80px_-50px_rgba(237,41,71,0.6)] sm:p-9"
                >
                  <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-crimson/25 blur-3xl" />
                  <div aria-hidden className="pointer-events-none absolute -bottom-28 -left-16 h-56 w-56 rounded-full bg-azure-500/10 blur-3xl" />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -right-2 top-4 select-none font-display text-[9rem] font-bold leading-none tracking-tighter text-white/[0.05] sm:text-[11rem]"
                  >
                    {MARKS[result.pathway]}
                  </span>

                  <div className="relative">
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-[0.75rem] font-semibold uppercase tracking-[0.18em] text-crimson-300">Your recommended pathway</p>
                      <span className="pass-stamp shrink-0 rounded-lg border-2 border-crimson-400 px-3 py-1 text-[0.75rem] font-bold uppercase tracking-[0.16em] text-crimson-300">
                        Matched
                      </span>
                    </div>
                    <h3
                      id="result-heading"
                      ref={headingRef}
                      tabIndex={-1}
                      className="mt-4 max-w-md font-display text-[2.25rem] font-bold leading-[1.05] tracking-tight outline-none sm:text-5xl"
                    >
                      {PATHWAYS[result.pathway].title}
                    </h3>
                    <p className="mt-4 max-w-lg text-[1rem] leading-relaxed text-white/75">{result.reason}</p>

                    <div aria-hidden className="relative -mx-9 my-7 border-t border-dashed border-white/15" />

                    <dl className="grid gap-x-8 gap-y-4 text-[0.9375rem] sm:grid-cols-2">
                      {[
                        ['Level', labelFor(LEVEL_OPTIONS, answers.level), 0],
                        ['Session', labelFor(SESSION_OPTIONS, answers.session), 1],
                        ['Subjects', answers.subjects.join(', '), 2],
                        ['Goal', labelFor(GOAL_OPTIONS, answers.goal), 3],
                      ].map(([k, v, i]) => (
                        <div key={k as string}>
                          <dt className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-white/50">{k}</dt>
                          <dd className="mt-1 flex items-start justify-between gap-3 font-medium text-white">
                            <span>{v}</span>
                            <button
                              type="button"
                              onClick={() => setStep(i as number)}
                              className="shrink-0 rounded text-[0.8125rem] font-medium text-white/50 underline-offset-4 outline-none hover:text-white hover:underline focus-visible:ring-2 focus-visible:ring-white"
                            >
                              Change<span className="sr-only"> {k}</span>
                            </button>
                          </dd>
                        </div>
                      ))}
                    </dl>

                    <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                      <Button href={applyHref}>Create account</Button>
                      <Button href={PATHWAYS[result.pathway].href} variant="inverse">
                        {result.pathway === 'subject-specific' ? 'Browse all courses' : `See ${PATHWAYS[result.pathway].title} courses`}
                      </Button>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-5">
                      {whatsappHref && (
                        <a
                          href={whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center gap-2 rounded-full text-[0.875rem] font-medium text-white/85 outline-none hover:text-white hover:underline focus-visible:ring-2 focus-visible:ring-white"
                        >
                          <MessageCircle className="h-4 w-4" aria-hidden /> Get this on WhatsApp
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={restart}
                        className="inline-flex min-h-11 items-center gap-2 rounded-full text-[0.875rem] font-medium text-white/85 outline-none hover:text-white hover:underline focus-visible:ring-2 focus-visible:ring-white"
                      >
                        <RotateCcw className="h-4 w-4" aria-hidden /> Start over
                      </button>
                      <p className="text-[0.8125rem] text-white/55 sm:ml-auto">
                        A starting suggestion; admissions confirm the fit.{' '}
                        <Link to="/contact?topic=admissions" className="font-medium text-white underline underline-offset-4">
                          Ask a question
                        </Link>
                      </p>
                    </div>
                  </div>
                </section>
              )
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
