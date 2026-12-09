import { useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { summaryFromParams } from '@/lib/pathwayFinder';
import { Button } from '@/components/ui/Button';
import { LightSelectField } from '@/components/ui/SelectField';
import { programs } from '@/data/content';
import { inquiryTopics, validateInquiry, type InquiryTopic } from '../../../lib/inquiries/schema';

const topicLabels: Record<InquiryTopic, string> = {
  admissions: 'Admissions',
  programs: 'A programme',
  portal: 'Student portal',
  general: 'Something else',
};

const fieldClass =
  'mt-2 h-12 w-full rounded-xl border border-charcoal-900/15 bg-white px-4 text-[0.9375rem] leading-none text-charcoal-900 outline-none transition-colors placeholder:text-charcoal-400 focus:border-crimson dark:border-white/15 dark:bg-charcoal-900 dark:text-white';

export function InquiryForm() {
  const [params] = useSearchParams();
  const requestedTopic = params.get('topic');
  const requestedProgram = params.get('program');
  const initialTopic = inquiryTopics.includes(requestedTopic as InquiryTopic)
    ? (requestedTopic as InquiryTopic)
    : 'admissions';
  const initialProgram = programs.some((program) => program.slug === requestedProgram)
    ? requestedProgram ?? ''
    : '';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState<InquiryTopic>(initialTopic);
  const [program, setProgram] = useState(initialProgram);
  const [message, setMessage] = useState(() => summaryFromParams(params));
  const [company, setCompany] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success'>('idle');

  const payload = useMemo(
    () => ({ name, email, phone, topic, program: topic === 'programs' ? program : '', message }),
    [name, email, phone, topic, program, message]
  );

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = validateInquiry(payload);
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
        setError(data?.error || 'The inquiry could not be sent.');
        return;
      }
      setStatus('success');
    } catch {
      setStatus('idle');
      setError('The inquiry could not be sent. Check your connection and try again.');
    }
  }

  if (status === 'success') {
    return (
      <div className="rounded-[1.25rem] border border-charcoal-900/10 bg-white px-6 py-10 dark:border-white/10 dark:bg-charcoal-800/60 sm:px-10" role="status">
        <p className="label-caps text-crimson-600 dark:text-crimson-400">Inquiry received</p>
        <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.03em] text-charcoal-900 dark:text-white">
          Thank you. We have your message.
        </h2>
        <p className="mt-4 body-copy text-charcoal-500 dark:text-charcoal-300">
          Aark will reply at {email}. This form does not create a student account.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="relative rounded-[1.25rem] border border-charcoal-900/10 bg-white px-6 py-8 dark:border-white/10 dark:bg-charcoal-800/60 sm:px-10 sm:py-10">
      <label className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
        Company
        <input tabIndex={-1} autoComplete="off" value={company} onChange={(event) => setCompany(event.target.value)} />
      </label>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <label className="block text-[0.875rem] font-medium text-charcoal-900 dark:text-white">
          Name
          <input className={fieldClass} name="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label className="block text-[0.875rem] font-medium text-charcoal-900 dark:text-white">
          Email
          <input className={fieldClass} name="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="block text-[0.875rem] font-medium text-charcoal-900 dark:text-white">
          Phone <span className="font-normal text-charcoal-600 dark:text-charcoal-400">(optional)</span>
          <input className={fieldClass} name="phone" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </label>
        <LightSelectField
          label="About"
          name="topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value as InquiryTopic)}
        >
          {inquiryTopics.map((item) => (
            <option key={item} value={item}>{topicLabels[item]}</option>
          ))}
        </LightSelectField>
      </div>
      {topic === 'programs' && (
        <LightSelectField
          className="mt-5"
          label="Programme"
          name="program"
          value={program}
          onChange={(e) => setProgram(e.target.value)}
        >
          <option value="">Not sure yet</option>
          {programs.map((item) => (
            <option key={item.slug} value={item.slug}>{item.title}</option>
          ))}
        </LightSelectField>
      )}
      <label className="mt-5 block text-[0.875rem] font-medium text-charcoal-900 dark:text-white">
        Message
        <textarea className={`${fieldClass} min-h-36 h-auto resize-y py-3 leading-relaxed`} name="message" value={message} onChange={(e) => setMessage(e.target.value)} required />
      </label>
      {error && (
        <p className="mt-4 text-[0.875rem] text-crimson" role="alert">{error}</p>
      )}
      <div className="mt-8">
        <Button type="submit" disabled={status === 'submitting'}>
          {status === 'submitting' ? 'Sending…' : 'Send inquiry'}
        </Button>
      </div>
    </form>
  );
}
