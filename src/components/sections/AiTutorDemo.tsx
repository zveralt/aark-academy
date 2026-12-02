import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, RotateCcw, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { tutorRequest, type Qualification } from '@/lib/tutorClient';

// Markdown + KaTeX are heavy: only load them once a demo answer arrives.
const TutorMessage = lazy(() =>
  import('@/components/tutor/TutorMessage').then((m) => ({ default: m.TutorMessage })),
);

const DEMO_LIMIT = 3;
const COUNT_KEY = 'aark.tutorDemo.count';

type Sample = { level: string; qualificationId: string; topicId: string; question: string };

const SAMPLES: Sample[] = [
  {
    level: 'O Level · 4024',
    qualificationId: 'o-level-4024',
    topicId: 'algebra',
    question: 'Solve the simultaneous equations 2x + y = 7 and x − y = 2.',
  },
  {
    level: 'IGCSE · 0580',
    qualificationId: 'igcse-0580',
    topicId: 'mensuration',
    question: 'A sector has radius 6 cm and angle 60°. Find its arc length and its area.',
  },
  {
    level: 'AS & A Level · 9709',
    qualificationId: 'a-level-9709',
    topicId: 'functions',
    question: 'Given f(x) = 2x + 3 and g(x) = x², find gf(x) and f⁻¹(x).',
  },
];

function readCount() {
  try {
    return Math.max(0, Number(localStorage.getItem(COUNT_KEY)) || 0);
  } catch {
    return 0;
  }
}

function writeCount(n: number) {
  try {
    localStorage.setItem(COUNT_KEY, String(n));
  } catch {
    /* storage unavailable — the server-side rate limit still applies */
  }
}

type Status = 'idle' | 'loading' | 'answered' | 'error';

export function AiTutorDemo() {
  const [qualifications, setQualifications] = useState<Qualification[] | null>(null);
  const [used, setUsed] = useState(readCount);
  const [status, setStatus] = useState<Status>('idle');
  const [active, setActive] = useState<Sample | null>(null);
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    tutorRequest(undefined, 'GET')
      .then((data) => setQualifications(data?.qualifications ?? []))
      .catch(() => setQualifications([]));
  }, []);

  // Move focus to the result once it changes, so keyboard and screen-reader users land on it.
  useEffect(() => {
    if (status === 'answered' || status === 'error') resultRef.current?.focus();
  }, [status]);

  const limitReached = used >= DEMO_LIMIT;
  const available = (s: Sample) => !qualifications || qualifications.some((q) => q.id === s.qualificationId && q.chat);
  const offline = qualifications !== null && !SAMPLES.some(available);
  const coverage = qualifications?.filter((q) => q.chat).map((q) => `${q.shortName} (${q.syllabusCode})`);

  async function ask(sample: Sample) {
    if (status === 'loading' || limitReached) return;
    setActive(sample);
    setAnswer('');
    setError('');
    setStatus('loading');
    let session: string | undefined;
    try {
      const started = await tutorRequest({ action: 'start', qualificationId: sample.qualificationId, topicId: sample.topicId });
      session = started?.session;
      if (!session) throw new Error('The tutor did not start a session.');
      const data = await tutorRequest({ action: 'message', session, content: sample.question });
      const reply = (data?.messages ?? []).filter((m) => m.role === 'tutor').map((m) => m.content).join('\n\n');
      if (!reply) throw new Error('The tutor returned an empty response.');
      setAnswer(reply);
      setStatus('answered');
      const next = used + 1; // only successful answers count towards the demo limit
      setUsed(next);
      writeCount(next);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The tutor could not answer just now.');
      setStatus('error');
    } finally {
      if (session) tutorRequest({ action: 'end', session }).catch(() => {});
    }
  }

  return (
    <section id="try-tutor" aria-labelledby="try-tutor-heading" className="section-y">
      <div className="container-x">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <span className="eyebrow">Live demo</span>
            <h2 id="try-tutor-heading" className="h-section mt-6">
              Try the <span className="accent-serif text-crimson">AI Tutor.</span>
            </h2>
            <p className="lede mt-6 max-w-md">
              Pick a sample question and see a worked answer from the syllabus-bound tutor.
            </p>
            <p className="mt-5 text-[0.9375rem] text-charcoal-700 dark:text-charcoal-200">
              <strong className="font-semibold text-charcoal-900 dark:text-white">Currently covers Mathematics only</strong>
              {coverage && coverage.length > 0 ? ` — ${coverage.join(', ')}.` : ' — O Level, IGCSE and AS & A Level.'}
            </p>
            <p className="mt-2 text-[0.875rem] text-charcoal-600 dark:text-charcoal-300">
              {limitReached
                ? 'You have used all 3 demo questions.'
                : `${DEMO_LIMIT - used} of ${DEMO_LIMIT} demo questions left.`}
            </p>
          </div>

          <div className="lg:col-span-7">
            <ul className="grid gap-3" aria-label="Sample questions">
              {SAMPLES.map((s) => {
                const disabled = limitReached || status === 'loading' || !available(s);
                const current = active?.question === s.question;
                return (
                  <li key={s.question}>
                    <button
                      type="button"
                      onClick={() => ask(s)}
                      disabled={disabled}
                      aria-pressed={current && status !== 'idle'}
                      className={`flex min-h-11 w-full items-start gap-3 rounded-2xl border p-4 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-crimson focus-visible:ring-offset-2 focus-visible:ring-offset-offwhite disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-offset-charcoal-900 sm:p-5 ${
                        current && status !== 'idle'
                          ? 'border-crimson/50 bg-crimson/[0.06] dark:bg-crimson/10'
                          : 'border-charcoal-900/10 bg-white/70 hover:border-crimson/40 dark:border-white/10 dark:bg-charcoal-800/40'
                      }`}
                    >
                      <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-crimson-600 dark:text-crimson-400" aria-hidden />
                      <span>
                        <span className="label-caps block text-charcoal-600 dark:text-charcoal-300">{s.level}</span>
                        <span className="mt-1.5 block text-[0.9375rem] font-medium text-charcoal-900 dark:text-white">{s.question}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div
              ref={resultRef}
              tabIndex={-1}
              aria-live="polite"
              aria-busy={status === 'loading'}
              className="mt-5 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-crimson"
            >
              {offline && (
                <p className="rounded-2xl border border-dashed border-charcoal-900/15 p-5 text-[0.9375rem] text-charcoal-700 dark:border-white/15 dark:text-charcoal-200">
                  The tutor is offline right now. Please try again later.
                </p>
              )}

              {status === 'loading' && (
                <p className="flex items-center gap-3 rounded-2xl border border-charcoal-900/10 p-5 text-[0.9375rem] text-charcoal-700 dark:border-white/10 dark:text-charcoal-200">
                  <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden />
                  The tutor is working through the question…
                </p>
              )}

              {status === 'error' && active && (
                <div role="alert" className="rounded-2xl border border-crimson/30 bg-crimson/[0.05] p-5">
                  <p className="text-[0.9375rem] text-charcoal-800 dark:text-charcoal-100">
                    Sorry — the tutor couldn’t answer just now. <span className="text-charcoal-600 dark:text-charcoal-300">({error})</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => ask(active)}
                    className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full border border-charcoal-900/15 px-5 text-[0.875rem] font-medium text-charcoal-900 outline-none transition-colors hover:border-crimson focus-visible:ring-2 focus-visible:ring-crimson dark:border-white/15 dark:text-white"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden /> Try again
                  </button>
                </div>
              )}

              {status === 'answered' && active && (
                <article aria-label="Tutor answer" className="rounded-2xl border border-charcoal-900/10 bg-white/80 p-5 dark:border-white/10 dark:bg-charcoal-800/50 sm:p-6">
                  <p className="label-caps text-charcoal-600 dark:text-charcoal-300">Tutor answer · {active.level}</p>
                  <div className="mt-3">
                    <Suspense fallback={<p className="whitespace-pre-wrap text-[0.975rem] leading-7">{answer}</p>}>
                      <TutorMessage content={answer} />
                    </Suspense>
                  </div>
                </article>
              )}

              {limitReached && status !== 'loading' && (
                <div className="mt-5 rounded-2xl bg-charcoal-900 p-6 text-white dark:bg-charcoal-800">
                  <p className="font-display text-xl font-semibold">Want to keep going?</p>
                  <p className="mt-2 text-[0.9375rem] text-white/85">
                    Create a student account to continue — the full AI Tutor is linked from the Student Portal.
                  </p>
                  <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                    <Button href="/student-portal">Create an account</Button>
                    <Link
                      to="/contact?topic=admissions"
                      className="inline-flex min-h-11 items-center justify-center rounded-full px-5 text-[0.875rem] font-medium text-white underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-white"
                    >
                      Talk to admissions
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
