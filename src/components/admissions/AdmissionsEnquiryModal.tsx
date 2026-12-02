import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { SelectField } from '@/components/ui/SelectField';
import {
  fetchCatalogueBatches,
  groupCourses,
  listSubjects,
  type QualificationLevelId,
} from '@/lib/lmsCourses';
import {
  admissionLevels,
  admissionSessions,
  validateInquiry,
} from '../../../lib/inquiries/schema';

type AdmissionsEnquiryModalProps = {
  open: boolean;
  onClose: () => void;
};

const fieldClass =
  'mt-2 h-12 w-full rounded-xl border border-white/12 bg-charcoal-900 px-4 text-[0.9375rem] leading-none text-white outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-white/35 focus-visible:border-crimson/50 focus-visible:ring-2 focus-visible:ring-crimson/20';

const OTHER_SUBJECT = 'Other subject';

export function AdmissionsEnquiryModal({ open, onClose }: AdmissionsEnquiryModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [qualification, setQualification] = useState('');
  const [subject, setSubject] = useState('');
  const [subjectOther, setSubjectOther] = useState('');
  const [session, setSession] = useState('');
  const [message, setMessage] = useState('');
  const [company, setCompany] = useState('');
  const [catalogCourses, setCatalogCourses] = useState<ReturnType<typeof groupCourses>>([]);
  const [error, setError] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success'>('idle');

  useEffect(() => {
    if (!open) return;
    previouslyFocused.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const frame = window.requestAnimationFrame(() => closeRef.current?.focus());

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused.current?.focus?.();
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setStatus('idle');
      setError('');
      return;
    }
    let cancelled = false;
    fetchCatalogueBatches()
      .then((batches) => {
        if (cancelled) return;
        setCatalogCourses(groupCourses(batches));
      })
      .catch(() => {
        if (!cancelled) setCatalogCourses([]);
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  const subjectOptions = useMemo(() => {
    const level = (qualification || undefined) as QualificationLevelId | undefined;
    const fromCatalog = listSubjects(catalogCourses, level);
    if (fromCatalog.length) return fromCatalog;
    // Honest fallback when Learn360 has not returned subjects yet.
    return ['Mathematics'];
  }, [catalogCourses, qualification]);

  useEffect(() => {
    if (subject && subject !== OTHER_SUBJECT && !subjectOptions.includes(subject)) {
      setSubject('');
    }
  }, [subject, subjectOptions]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = validateInquiry({
      name,
      email,
      phone,
      topic: 'admissions',
      qualification,
      session,
      subject,
      subjectOther,
      message,
      program: qualification,
    });
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }
    setError('');
    setStatus('submitting');
    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...parsed.value, company }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setStatus('idle');
        setError(data?.error || 'The enquiry could not be sent.');
        return;
      }
      setStatus('success');
    } catch {
      setStatus('idle');
      setError('The enquiry could not be sent. Check your connection and try again.');
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-6" role="presentation">
      <button
        type="button"
        aria-label="Close admissions enquiry"
        className="absolute inset-0 bg-charcoal-950/70 backdrop-blur-[2px] transition-opacity duration-300 motion-safe:animate-[fadeIn_200ms_ease-out]"
        onClick={onClose}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 flex max-h-[min(92dvh,44rem)] w-full max-w-xl flex-col overflow-hidden rounded-t-[1.5rem] border border-white/10 bg-charcoal-950 text-white shadow-[0_40px_120px_-50px_rgba(0,0,0,0.85)] motion-safe:animate-[modalIn_320ms_cubic-bezier(0.22,1,0.36,1)] sm:rounded-[1.5rem]"
      >
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(30,77,140,0.28),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(237,41,71,0.12),transparent_50%)]" />
        <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-crimson/55 to-transparent" />

        <div className="relative flex items-start justify-between gap-4 border-b border-white/10 px-5 py-5 sm:px-7">
          <div>
            <p className="label-caps text-crimson-400">Admissions</p>
            <h2 id={titleId} className="mt-2 font-display text-2xl font-semibold tracking-[-0.03em] sm:text-[1.75rem]">
              Start your enquiry
            </h2>
            <p className="mt-2 max-w-sm text-[0.875rem] leading-relaxed text-white/60">
              Tell us about the student, qualification level and subject of interest. Aark supports Cambridge learners across academic programmes.
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/12 text-white/70 transition-colors hover:border-white/30 hover:text-white"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative overflow-y-auto px-5 py-6 sm:px-7 sm:py-7">
          {status === 'success' ? (
            <div role="status">
              <p className="label-caps text-crimson-400">Enquiry received</p>
              <h3 className="mt-3 font-display text-2xl font-semibold tracking-[-0.03em]">Thank you. Your message is with admissions.</h3>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-white/65">
                Aark will reply at {email}. This enquiry does not create a student account or confirm enrolment.
              </p>
              <div className="mt-8">
                <Button type="button" onClick={onClose} variant="inverse">
                  Close
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="space-y-5">
              <label className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
                Company
                <input tabIndex={-1} autoComplete="off" value={company} onChange={(event) => setCompany(event.target.value)} />
              </label>

              <label className="block text-[0.875rem] font-medium text-white">
                <span className="inline-flex items-center gap-1">
                  Student’s full name <span className="text-crimson" aria-hidden>*</span>
                </span>
                <input
                  className={fieldClass}
                  name="name"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </label>

              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block text-[0.875rem] font-medium text-white">
                  <span className="inline-flex items-center gap-1">
                    Email address <span className="text-crimson" aria-hidden>*</span>
                  </span>
                  <input
                    className={fieldClass}
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                </label>
                <label className="block text-[0.875rem] font-medium text-white">
                  <span className="inline-flex items-center gap-1">
                    WhatsApp / contact number <span className="text-crimson" aria-hidden>*</span>
                  </span>
                  <input
                    className={fieldClass}
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    required
                  />
                </label>
              </div>

              <SelectField
                label="Qualification level"
                name="qualification"
                requiredMark
                value={qualification}
                onChange={(event) => {
                  setQualification(event.target.value);
                  setSubject('');
                }}
                required
              >
                <option value="">Select a level</option>
                {admissionLevels.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </SelectField>

              <SelectField
                label="Subject of interest"
                name="subject"
                requiredMark
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                required
                disabled={!qualification}
              >
                <option value="">{qualification ? 'Select a subject' : 'Choose a level first'}</option>
                {subjectOptions.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
                <option value={OTHER_SUBJECT}>{OTHER_SUBJECT}</option>
              </SelectField>

              {subject === OTHER_SUBJECT && (
                <label className="block text-[0.875rem] font-medium text-white">
                  <span className="inline-flex items-center gap-1">
                    Specify subject <span className="text-crimson" aria-hidden>*</span>
                  </span>
                  <input
                    className={fieldClass}
                    name="subjectOther"
                    value={subjectOther}
                    onChange={(event) => setSubjectOther(event.target.value)}
                    placeholder="e.g. Chemistry, Business Studies"
                    required
                  />
                </label>
              )}

              <SelectField
                label="Preferred examination session"
                name="session"
                requiredMark
                value={session}
                onChange={(event) => setSession(event.target.value)}
                required
              >
                <option value="">Select a session</option>
                {admissionSessions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </SelectField>

              <label className="block text-[0.875rem] font-medium text-white">
                Additional message <span className="font-normal text-white/45">(optional)</span>
                <textarea
                  className={`${fieldClass} min-h-[7rem] resize-y py-3 leading-relaxed`}
                  name="message"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Share any context that would help admissions respond."
                />
              </label>

              {error && (
                <div className="rounded-2xl border border-crimson/25 bg-crimson/10 px-4 py-3 text-[0.875rem] text-crimson-100" role="alert">
                  <p className="font-medium text-white">Enquiry not sent</p>
                  <p className="mt-1 text-white/75">{error}</p>
                </div>
              )}

              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
                <Button type="submit" disabled={status === 'submitting'} className="w-full sm:w-auto">
                  {status === 'submitting' ? 'Sending…' : 'Submit enquiry'}
                </Button>
                <Button type="button" variant="inverse" onClick={onClose} className="w-full sm:w-auto">
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
