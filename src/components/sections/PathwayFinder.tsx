import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, MessageCircle, RotateCcw } from 'lucide-react';
import { ChoiceOption as Option } from '@/components/ui/ChoiceOption';
import { Button } from '@/components/ui/Button';
import {
  GOAL_OPTIONS,
  LEVEL_OPTIONS,
  PATHWAYS,
  SESSION_OPTIONS,
  SUBJECT_OPTIONS,
  registerHref,
  recommendPathway,
  type QuizAnswers,
} from '@/lib/pathwayFinder';

/** TODO: set Aark's WhatsApp number in international format without "+" (e.g. "923001234567"). Link stays hidden while empty. */
const WHATSAPP_NUMBER = '';

type Draft = { level: string; session: string; subjects: string[]; goal: string };
const EMPTY: Draft = { level: '', session: '', subjects: [], goal: '' };

const STEPS = [
  { key: 'level', title: 'What is your current level or class?' },
  { key: 'session', title: 'Which exam session are you aiming for?' },
  { key: 'subjects', title: 'Which subjects do you need?' },
  { key: 'goal', title: 'What is your main goal?' },
] as const;

const focusRing =
  'outline-none focus-visible:ring-2 focus-visible:ring-crimson focus-visible:ring-offset-2 focus-visible:ring-offset-offwhite dark:focus-visible:ring-offset-charcoal-900';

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

  return (
    <section id="find-your-pathway" aria-labelledby="pathway-finder-heading" className="section-y">
      <div className="container-x">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <span className="eyebrow">Pathway finder</span>
            <h2 id="pathway-finder-heading" className="h-section mt-6">
              Find your <span className="accent-serif text-crimson">pathway.</span>
            </h2>
            <p className="lede mt-6 max-w-md">
              Four quick questions and we’ll suggest the Aark programme that fits your level, exam session and goals.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-charcoal-900/10 bg-white/70 p-5 dark:border-white/10 dark:bg-charcoal-800/40 sm:p-8">
              <div>
                <p className="text-[0.875rem] font-medium text-charcoal-700 dark:text-charcoal-200">
                  {done ? 'Your recommendation' : `Step ${step + 1} of ${STEPS.length}`}
                </p>
                <div
                  role="progressbar"
                  aria-label="Quiz progress"
                  aria-valuemin={0}
                  aria-valuemax={STEPS.length}
                  aria-valuenow={progress}
                  aria-valuetext={done ? 'Complete' : `Step ${step + 1} of ${STEPS.length}`}
                  className="mt-3 flex gap-1.5"
                >
                  {STEPS.map((s, i) => (
                    <span
                      key={s.key}
                      className={`h-1.5 flex-1 rounded-full transition-colors ${i < progress || (i === step && !done) ? 'bg-crimson-600' : 'bg-charcoal-900/10 dark:bg-white/10'}`}
                    />
                  ))}
                </div>
              </div>

              {!done ? (
                <form
                  className="mt-8"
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
                        className="font-display text-2xl font-semibold tracking-tight text-charcoal-900 outline-none dark:text-white sm:text-[1.75rem]"
                      >
                        {current.title}
                      </h3>
                      {current.key === 'subjects' && (
                        <span className="mt-2 block text-[0.9375rem] text-charcoal-600 dark:text-charcoal-300">Choose all that apply.</span>
                      )}
                    </legend>

                    <div className={`mt-6 grid gap-3 ${current.key === 'subjects' ? 'sm:grid-cols-2' : ''}`}>
                      {current.key === 'level' &&
                        LEVEL_OPTIONS.map((o) => (
                          <Option key={o.value} type="radio" name="level" label={o.label} checked={draft.level === o.value} onChange={() => pick('level', o.value)} />
                        ))}
                      {current.key === 'session' &&
                        SESSION_OPTIONS.map((o) => (
                          <Option key={o.value} type="radio" name="session" label={o.label} checked={draft.session === o.value} onChange={() => pick('session', o.value)} />
                        ))}
                      {current.key === 'subjects' &&
                        SUBJECT_OPTIONS.map((s) => (
                          <Option key={s} type="checkbox" name="subjects" label={s} checked={draft.subjects.includes(s)} onChange={() => toggleSubject(s)} />
                        ))}
                      {current.key === 'goal' &&
                        GOAL_OPTIONS.map((o) => (
                          <Option key={o.value} type="radio" name="goal" label={o.label} checked={draft.goal === o.value} onChange={() => pick('goal', o.value)} />
                        ))}
                    </div>
                  </fieldset>

                  <div className="mt-8 flex items-center justify-between gap-3">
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
                      className={`inline-flex min-h-12 items-center gap-2 rounded-full bg-crimson-600 px-6 text-[0.875rem] font-medium text-white transition-colors hover:bg-crimson-700 disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
                    >
                      {step === STEPS.length - 1 ? 'See my pathway' : 'Next'}
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                </form>
              ) : (
                result &&
                answers && (
                  <section className="mt-8" aria-labelledby="result-heading">
                    <p className="label-caps text-crimson-600 dark:text-crimson-400">Recommended pathway</p>
                    <h3
                      id="result-heading"
                      ref={headingRef}
                      tabIndex={-1}
                      className="mt-2 font-display text-3xl font-bold tracking-tight text-charcoal-900 outline-none dark:text-white sm:text-4xl"
                    >
                      {PATHWAYS[result.pathway].title}
                    </h3>
                    <p className="mt-4 text-[1rem] leading-relaxed text-charcoal-700 dark:text-charcoal-200">{result.reason}</p>

                    <dl className="mt-6 grid gap-x-6 gap-y-3 border-t border-charcoal-900/10 pt-5 text-[0.9375rem] dark:border-white/10 sm:grid-cols-2">
                      {[
                        ['Level', LEVEL_OPTIONS.find((o) => o.value === answers.level)?.label],
                        ['Session', SESSION_OPTIONS.find((o) => o.value === answers.session)?.label],
                        ['Subjects', answers.subjects.join(', ')],
                        ['Goal', GOAL_OPTIONS.find((o) => o.value === answers.goal)?.label],
                      ].map(([k, v]) => (
                        <div key={k}>
                          <dt className="text-charcoal-600 dark:text-charcoal-300">{k}</dt>
                          <dd className="font-medium text-charcoal-900 dark:text-white">{v}</dd>
                        </div>
                      ))}
                    </dl>

                    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                      <Button href={applyHref}>Enrol / Apply Now</Button>
                      <Button href={PATHWAYS[result.pathway].href} variant="outline">
                        {result.pathway === 'subject-specific' ? 'Browse all courses' : `See ${PATHWAYS[result.pathway].title} courses`}
                      </Button>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
                      {whatsappHref && (
                        <a
                          href={whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex min-h-11 items-center gap-2 rounded-full text-[0.875rem] font-medium text-charcoal-800 hover:underline dark:text-charcoal-100 ${focusRing}`}
                        >
                          <MessageCircle className="h-4 w-4" aria-hidden /> Get this on WhatsApp
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={restart}
                        className={`inline-flex min-h-11 items-center gap-2 rounded-full text-[0.875rem] font-medium text-charcoal-700 hover:underline dark:text-charcoal-200 ${focusRing}`}
                      >
                        <RotateCcw className="h-4 w-4" aria-hidden /> Start over
                      </button>
                    </div>
                    <p className="mt-6 text-[0.875rem] text-charcoal-600 dark:text-charcoal-300">
                      This is a starting suggestion — our admissions team will confirm the right fit.{' '}
                      <Link to="/contact?topic=admissions" className="font-medium text-charcoal-900 underline underline-offset-4 dark:text-white">
                        Ask a question
                      </Link>
                    </p>
                  </section>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
