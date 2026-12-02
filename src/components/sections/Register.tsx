import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Loader2, Pencil, Send } from 'lucide-react';
import { ChoiceOption } from '@/components/ui/ChoiceOption';
import { registration as copy } from '@/data/registration';
import {
  STEP_FIELDS,
  draftFromParams,
  emptyDraft,
  enabledModes,
  isReady,
  labelOf,
  normalizeWhatsApp,
  toInquiry,
  validate,
  type Errors,
  type FieldKey,
  type RegisterDraft,
} from '@/lib/registration';
import { validateInquiry } from '../../../lib/inquiries/schema';

const STORAGE_KEY = 'aark.register.draft';
const STEP_TITLES = ['Who’s joining', 'Level & subjects', 'Timing & mode', 'Review & send'];

const focusRing =
  'outline-none focus-visible:ring-2 focus-visible:ring-crimson focus-visible:ring-offset-2 focus-visible:ring-offset-offwhite dark:focus-visible:ring-offset-charcoal-900';
const inputClass =
  'h-12 w-full rounded-xl border bg-white px-4 text-[0.9375rem] text-charcoal-900 outline-none transition-[border-color,box-shadow] placeholder:text-charcoal-500 focus-visible:border-crimson/60 focus-visible:ring-2 focus-visible:ring-crimson/25 dark:bg-charcoal-900 dark:text-white dark:placeholder:text-charcoal-400';

/** Only accept known keys with the right types from storage. */
function readStored(): Partial<RegisterDraft> {
  try {
    const raw = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{}');
    const base = emptyDraft();
    const out: Partial<RegisterDraft> = {};
    for (const key of Object.keys(base) as FieldKey[]) {
      const v = raw?.[key];
      if (key === 'subjects') {
        if (Array.isArray(v)) out.subjects = v.filter((s) => copy.subjects.includes(s));
      } else if (typeof v === 'string') {
        (out as Record<string, string>)[key] = v.slice(0, 120);
      }
    }
    if (out.mode && !enabledModes.some((m) => m.id === out.mode)) delete out.mode;
    return out;
  } catch {
    return {};
  }
}

function ErrorText({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-2 text-[0.875rem] font-medium text-crimson-700 dark:text-crimson-300">
      {children}
    </p>
  );
}

function Group({ legend, name, error, children, hint }: { legend: string; name: string; error?: string; hint?: string; children: ReactNode }) {
  const errId = `reg-${name}-error`;
  return (
    <fieldset aria-describedby={error ? errId : undefined}>
      <legend className="text-[0.9375rem] font-semibold text-charcoal-900 dark:text-white">
        {legend}
        {hint && <span className="ml-2 font-normal text-charcoal-600 dark:text-charcoal-300">{hint}</span>}
      </legend>
      <div className="mt-3">{children}</div>
      <ErrorText id={errId}>{error}</ErrorText>
    </fieldset>
  );
}

function PassRow({ label, value }: { label: string; value: ReactNode }) {
  const empty = value === '' || value === undefined || (Array.isArray(value) && value.length === 0);
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-white/10 py-3 first:border-t-0">
      <dt className="shrink-0 text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-white/60">{label}</dt>
      <dd className={`text-right text-[0.9375rem] font-medium transition-colors duration-300 ${empty ? 'text-white/45' : 'text-white'}`}>
        {empty ? '—' : value}
      </dd>
    </div>
  );
}

export function Register() {
  const [params] = useSearchParams();
  const [draft, setDraft] = useState<RegisterDraft>(() => ({ ...emptyDraft(), ...readStored(), ...draftFromParams(params) }));
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [serverError, setServerError] = useState('');
  const [company, setCompany] = useState(''); // honeypot, same as the contact form
  const headingRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const prevStep = useRef(step);
  const paramKey = params.toString();
  const firstParams = useRef(paramKey);

  // Persist the draft for this tab.
  useEffect(() => {
    if (status === 'sent') return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    } catch {
      /* storage unavailable */
    }
  }, [draft, status]);

  // New params after mount (quiz / timetable CTA on this page) pre-fill the draft again.
  useEffect(() => {
    if (paramKey === firstParams.current) return;
    firstParams.current = paramKey;
    const fromUrl = draftFromParams(new URLSearchParams(paramKey));
    if (Object.keys(fromUrl).length) {
      setDraft((d) => ({ ...d, ...fromUrl }));
      setStatus('idle');
    }
  }, [paramKey]);

  // Move focus to the step heading when the step changes (not on first load).
  useEffect(() => {
    if (prevStep.current !== step) headingRef.current?.focus();
    prevStep.current = step;
  }, [step]);

  const ready = isReady(draft);
  const levelLabel = labelOf(copy.levels, draft.level);

  function set<K extends FieldKey>(key: K, value: RegisterDraft[K]) {
    setDraft((d) => {
      const next = { ...d, [key]: value };
      // Once an error is showing, re-check that field as the user fixes it.
      setErrors((e) => (e[key] ? { ...e, [key]: validate(next, [key])[key] } : e));
      return next;
    });
  }

  function toggleSubject(subject: string) {
    set('subjects', draft.subjects.includes(subject) ? draft.subjects.filter((s) => s !== subject) : [...draft.subjects, subject]);
  }

  function focusField(key: FieldKey) {
    const form = formRef.current;
    const el = form?.querySelector<HTMLElement>(`#reg-${key}`) ?? form?.querySelector<HTMLElement>(`[name="reg-${key}"]`);
    el?.focus();
  }

  function next(e: FormEvent) {
    e.preventDefault();
    if (step < 3) {
      const found = validate(draft, STEP_FIELDS[step]);
      setErrors(found);
      const first = STEP_FIELDS[step].find((k) => found[k]);
      if (first) return focusField(first);
      setStep(step + 1);
      return;
    }
    void send();
  }

  async function send() {
    setServerError('');
    const all = validate(draft, STEP_FIELDS.flat());
    const firstBad = STEP_FIELDS.findIndex((fields) => fields.some((k) => all[k]));
    if (firstBad !== -1) {
      setErrors(all);
      setStep(firstBad);
      return;
    }
    const parsed = validateInquiry(toInquiry(draft));
    if (!parsed.ok) {
      setServerError(parsed.error);
      return;
    }
    setStatus('sending');
    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...parsed.value, company }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setStatus('idle');
        setServerError(data?.error || 'Your registration could not be sent. Please try again.');
        return;
      }
      setStatus('sent');
      try {
        sessionStorage.removeItem(STORAGE_KEY);
      } catch {
        /* ignore */
      }
    } catch {
      setStatus('idle');
      setServerError('Your registration could not be sent. Check your connection and try again.');
    }
  }

  function startOver() {
    setDraft(emptyDraft());
    setErrors({});
    setServerError('');
    setStatus('idle');
    setStep(0);
  }

  useEffect(() => {
    if (status === 'sent') headingRef.current?.focus();
  }, [status]);

  const textField = (key: 'name' | 'email', label: string, props: { type: string; autoComplete: string; placeholder?: string }) => (
    <div>
      <label htmlFor={`reg-${key}`} className="block text-[0.9375rem] font-semibold text-charcoal-900 dark:text-white">
        {label}
      </label>
      <input
        id={`reg-${key}`}
        {...props}
        value={draft[key]}
        onChange={(e) => set(key, e.target.value)}
        aria-invalid={errors[key] ? true : undefined}
        aria-describedby={errors[key] ? `reg-${key}-error` : undefined}
        className={`${inputClass} mt-2 ${errors[key] ? 'border-crimson-600' : 'border-charcoal-900/15 dark:border-white/15'}`}
      />
      <ErrorText id={`reg-${key}-error`}>{errors[key]}</ErrorText>
    </div>
  );

  return (
    <section id="register" aria-labelledby="register-heading" className="section-y">
      <div className="container-x">
        <div className="max-w-3xl">
          <span className="eyebrow">{copy.eyebrow}</span>
          <h2 id="register-heading" className="h-section mt-6">
            {copy.title} <span className="accent-serif text-crimson">{copy.titleAccent}</span>
          </h2>
          <p className="lede mt-6 max-w-2xl">{copy.lede}</p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:mt-16 lg:grid-cols-12 lg:gap-10">
          {/* Admission pass: first on mobile (above the form), right column on desktop. */}
          <aside aria-label="Admission pass preview" className="lg:col-span-5 lg:col-start-8 lg:row-start-1">
            <div className="lg:sticky lg:top-28">
              <div className="relative overflow-hidden rounded-[1.5rem] border border-white/10 bg-charcoal-950 p-6 text-white shadow-[0_40px_80px_-50px_rgba(237,41,71,0.55)] sm:p-7">
                <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-crimson/20 blur-3xl" />
                <div className="relative flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[0.75rem] font-semibold uppercase tracking-[0.18em] text-crimson-300">Aark Academy</p>
                    <p className="mt-1 font-display text-2xl font-bold tracking-tight">Admission pass</p>
                    <p className="mt-1 text-[0.875rem] text-white/70">{labelOf(copy.sessions, draft.session) || 'Session to be chosen'}</p>
                  </div>
                  <span
                    key={status === 'sent' ? 'sent' : ready ? 'ready' : 'draft'}
                    className={`pass-stamp shrink-0 rounded-lg border-2 px-3 py-1 text-[0.8125rem] font-bold uppercase tracking-[0.16em] ${
                      status === 'sent' || ready ? 'border-crimson-400 text-crimson-300' : 'border-white/40 text-white/70'
                    }`}
                  >
                    {status === 'sent' ? 'Sent' : ready ? 'Ready' : 'Draft'}
                  </span>
                </div>
                <p className="sr-only" aria-live="polite">
                  {status === 'sent' ? 'Admission pass sent.' : ready ? 'Admission pass ready to send.' : ''}
                </p>

                {/* Perforation */}
                <div aria-hidden className="relative -mx-7 my-5 border-t border-dashed border-white/20" />

                <dl className="relative">
                  <PassRow label="Name" value={draft.name.trim()} />
                  <PassRow label="Level" value={levelLabel} />
                  <PassRow
                    label="Subjects"
                    value={
                      draft.subjects.length ? (
                        <span className="flex flex-wrap justify-end gap-1.5">
                          {draft.subjects.map((s) => (
                            <span key={s} className="rounded-full bg-white/10 px-2.5 py-0.5 text-[0.8125rem]">
                              {s}
                            </span>
                          ))}
                        </span>
                      ) : (
                        ''
                      )
                    }
                  />
                  <PassRow label="Mode" value={labelOf(copy.modes, draft.mode)} />
                  <PassRow label="Preferred time" value={labelOf(copy.timings, draft.timing)} />
                  {draft.batch && <PassRow label="Batch" value={draft.batch} />}
                  {draft.plan && <PassRow label="Fee plan" value={labelOf(copy.plans, draft.plan)} />}
                </dl>
              </div>
            </div>
          </aside>

          <div className="lg:col-span-7 lg:row-start-1">
            <div className="rounded-2xl border border-charcoal-900/10 bg-white/70 p-5 dark:border-white/10 dark:bg-charcoal-800/40 sm:p-8">
              {status === 'sent' ? (
                <div role="status">
                  <h3 ref={headingRef} tabIndex={-1} className="font-display text-2xl font-semibold tracking-tight text-charcoal-900 outline-none dark:text-white">
                    {copy.successTitle}
                  </h3>
                  <p className="mt-3 text-[0.9375rem] leading-7 text-charcoal-700 dark:text-charcoal-200">{copy.successBody}</p>
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <Link
                      to="/student-portal"
                      className={`inline-flex min-h-12 items-center justify-center rounded-full bg-crimson-600 px-6 text-[0.875rem] font-medium text-white hover:bg-crimson-700 ${focusRing}`}
                    >
                      Go to the Student Portal
                    </Link>
                    <button
                      type="button"
                      onClick={startOver}
                      className={`inline-flex min-h-12 items-center justify-center rounded-full px-5 text-[0.875rem] font-medium text-charcoal-700 hover:underline dark:text-charcoal-200 ${focusRing}`}
                    >
                      Register someone else
                    </button>
                  </div>
                </div>
              ) : (
                <form ref={formRef} onSubmit={next} noValidate>
                  <p className="text-[0.875rem] font-medium text-charcoal-700 dark:text-charcoal-200">
                    Step {step + 1} of 4 · {STEP_TITLES[step]}
                  </p>
                  <div
                    role="progressbar"
                    aria-label="Registration progress"
                    aria-valuemin={1}
                    aria-valuemax={4}
                    aria-valuenow={step + 1}
                    aria-valuetext={`Step ${step + 1} of 4: ${STEP_TITLES[step]}`}
                    className="mt-3 flex gap-1.5"
                  >
                    {STEP_TITLES.map((t, i) => (
                      <span key={t} className={`h-1.5 flex-1 rounded-full transition-colors ${i <= step ? 'bg-crimson-600' : 'bg-charcoal-900/10 dark:bg-white/10'}`} />
                    ))}
                  </div>

                  <h3 ref={headingRef} tabIndex={-1} className="mt-7 font-display text-2xl font-semibold tracking-tight text-charcoal-900 outline-none dark:text-white">
                    {STEP_TITLES[step]}
                  </h3>

                  {/* Honeypot — hidden from people, filled by bots. */}
                  <label className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden>
                    Company
                    <input tabIndex={-1} autoComplete="off" value={company} onChange={(e) => setCompany(e.target.value)} />
                  </label>

                  <div className="mt-6 space-y-7">
                    {step === 0 && (
                      <>
                        <Group legend="Registering as" name="who" error={errors.who}>
                          <div className="grid gap-3 sm:grid-cols-2">
                            {copy.who.map((o) => (
                              <ChoiceOption key={o.id} type="radio" name="reg-who" label={o.label} checked={draft.who === o.id} onChange={() => set('who', o.id)} />
                            ))}
                          </div>
                        </Group>
                        {textField('name', 'Student’s full name', { type: 'text', autoComplete: draft.who === 'parent' ? 'off' : 'name' })}
                        {textField('email', 'Email', { type: 'email', autoComplete: 'email', placeholder: 'name@example.com' })}
                        <div>
                          <label htmlFor="reg-whatsapp" className="block text-[0.9375rem] font-semibold text-charcoal-900 dark:text-white">
                            WhatsApp number
                          </label>
                          <p id="reg-whatsapp-hint" className="mt-1 text-[0.875rem] text-charcoal-600 dark:text-charcoal-300">
                            Pakistani mobile, e.g. 300 1234567
                          </p>
                          <div className="mt-2 flex">
                            <span className="inline-flex h-12 items-center rounded-l-xl border border-r-0 border-charcoal-900/15 bg-charcoal-900/[0.04] px-3.5 text-[0.9375rem] font-medium text-charcoal-800 dark:border-white/15 dark:bg-white/[0.06] dark:text-charcoal-100">
                              +92
                            </span>
                            <input
                              id="reg-whatsapp"
                              type="tel"
                              inputMode="tel"
                              autoComplete="tel-national"
                              placeholder="300 1234567"
                              value={draft.whatsapp}
                              onChange={(e) => set('whatsapp', e.target.value)}
                              onBlur={() => {
                                const n = normalizeWhatsApp(draft.whatsapp);
                                if (n) set('whatsapp', `${n.slice(0, 3)} ${n.slice(3)}`);
                              }}
                              aria-invalid={errors.whatsapp ? true : undefined}
                              aria-describedby={`reg-whatsapp-hint${errors.whatsapp ? ' reg-whatsapp-error' : ''}`}
                              className={`${inputClass} rounded-l-none ${errors.whatsapp ? 'border-crimson-600' : 'border-charcoal-900/15 dark:border-white/15'}`}
                            />
                          </div>
                          <ErrorText id="reg-whatsapp-error">{errors.whatsapp}</ErrorText>
                        </div>
                      </>
                    )}

                    {step === 1 && (
                      <>
                        <Group legend="Level" name="level" error={errors.level}>
                          <div className="grid grid-cols-2 gap-3">
                            {copy.levels.map((o) => (
                              <ChoiceOption key={o.id} type="radio" name="reg-level" label={o.label} checked={draft.level === o.id} onChange={() => set('level', o.id)} />
                            ))}
                          </div>
                        </Group>
                        <Group legend="Subjects" hint="Choose all that apply" name="subjects" error={errors.subjects}>
                          <div className="grid gap-3 sm:grid-cols-2">
                            {copy.subjects.map((s) => (
                              <ChoiceOption key={s} type="checkbox" name="reg-subjects" label={s} checked={draft.subjects.includes(s)} onChange={() => toggleSubject(s)} />
                            ))}
                          </div>
                        </Group>
                        <Group legend="Target exam session" name="session" error={errors.session}>
                          <div className="grid gap-3 sm:grid-cols-3">
                            {copy.sessions.map((o) => (
                              <ChoiceOption key={o.id} type="radio" name="reg-session" label={o.label} checked={draft.session === o.id} onChange={() => set('session', o.id)} />
                            ))}
                          </div>
                        </Group>
                      </>
                    )}

                    {step === 2 && (
                      <>
                        <Group legend="Preferred timing" name="timing" error={errors.timing}>
                          <div className="grid grid-cols-2 gap-3">
                            {copy.timings.map((o) => (
                              <ChoiceOption key={o.id} type="radio" name="reg-timing" label={o.label} checked={draft.timing === o.id} onChange={() => set('timing', o.id)} />
                            ))}
                          </div>
                        </Group>
                        {enabledModes.length > 1 ? (
                          <Group legend="Mode" name="mode" error={errors.mode}>
                            <div className="grid gap-3 sm:grid-cols-2">
                              {enabledModes.map((o) => (
                                <ChoiceOption key={o.id} type="radio" name="reg-mode" label={o.label} checked={draft.mode === o.id} onChange={() => set('mode', o.id)} />
                              ))}
                            </div>
                          </Group>
                        ) : (
                          <p className="rounded-xl border border-charcoal-900/10 px-4 py-3 text-[0.9375rem] text-charcoal-700 dark:border-white/10 dark:text-charcoal-200">
                            <span className="font-semibold text-charcoal-900 dark:text-white">Mode:</span> {enabledModes[0]?.label}
                          </p>
                        )}
                        {draft.batch && (
                          <p className="text-[0.9375rem] text-charcoal-700 dark:text-charcoal-200">
                            Requested batch: <span className="font-semibold text-charcoal-900 dark:text-white">{draft.batch}</span>{' '}
                            <button type="button" onClick={() => set('batch', '')} className={`ml-1 min-h-11 rounded px-1 underline underline-offset-4 ${focusRing}`}>
                              Remove
                            </button>
                          </p>
                        )}
                      </>
                    )}

                    {step === 3 && (
                      <dl className="divide-y divide-charcoal-900/10 rounded-xl border border-charcoal-900/10 dark:divide-white/10 dark:border-white/10">
                        {(
                          [
                            ['Who’s joining', labelOf(copy.who, draft.who), 0],
                            ['Student', draft.name.trim(), 0],
                            ['Email', draft.email.trim(), 0],
                            ['WhatsApp', `+92 ${normalizeWhatsApp(draft.whatsapp)}`, 0],
                            ['Level', levelLabel, 1],
                            ['Subjects', draft.subjects.join(', '), 1],
                            ['Session', labelOf(copy.sessions, draft.session), 1],
                            ['Preferred time', labelOf(copy.timings, draft.timing), 2],
                            ['Mode', labelOf(copy.modes, draft.mode), 2],
                            ...(draft.batch ? [['Batch', draft.batch, 2] as const] : []),
                            ...(draft.plan ? [['Fee plan', labelOf(copy.plans, draft.plan), 2] as const] : []),
                          ] as const
                        ).map(([label, value, target]) => (
                          <div key={label} className="flex items-center justify-between gap-3 px-4 py-2.5">
                            <div className="min-w-0">
                              <dt className="text-[0.8125rem] text-charcoal-600 dark:text-charcoal-300">{label}</dt>
                              <dd className="break-words text-[0.9375rem] font-medium text-charcoal-900 dark:text-white">{value}</dd>
                            </div>
                            <button
                              type="button"
                              onClick={() => setStep(target)}
                              aria-label={`Edit ${label}`}
                              className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-charcoal-600 hover:bg-charcoal-900/[0.05] hover:text-charcoal-900 dark:text-charcoal-300 dark:hover:bg-white/[0.06] dark:hover:text-white ${focusRing}`}
                            >
                              <Pencil className="h-4 w-4" aria-hidden />
                            </button>
                          </div>
                        ))}
                      </dl>
                    )}
                  </div>

                  {serverError && (
                    <p role="alert" className="mt-6 rounded-xl border border-crimson/30 bg-crimson/[0.06] px-4 py-3 text-[0.9375rem] text-crimson-700 dark:text-crimson-200">
                      {serverError}
                    </p>
                  )}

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
                      disabled={status === 'sending'}
                      className={`inline-flex min-h-12 items-center gap-2 rounded-full bg-crimson-600 px-6 text-[0.875rem] font-medium text-white transition-colors hover:bg-crimson-700 disabled:opacity-60 ${focusRing}`}
                    >
                      {step < 3 ? (
                        <>
                          Next <ArrowRight className="h-4 w-4" aria-hidden />
                        </>
                      ) : status === 'sending' ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden /> Sending…
                        </>
                      ) : (
                        <>
                          Send registration <Send className="h-4 w-4" aria-hidden />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
              <p className="mt-6 border-t border-charcoal-900/10 pt-4 text-[0.875rem] text-charcoal-600 dark:border-white/10 dark:text-charcoal-300">
                {copy.privacyNote}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
