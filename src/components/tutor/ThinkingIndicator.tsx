import { useEffect, useState } from 'react';

const STEPS = ['Thinking…', 'Working through the steps…', 'Checking the mark scheme…', 'Putting it into words…'];

/** "The tutor is working": a softly pulsing Aark red mark and status text that changes every 2s. */
export function ThinkingIndicator() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setStep((s) => (s + 1) % STEPS.length), 2000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <div className="flex items-center gap-3" role="status" aria-live="polite">
      <svg viewBox="0 0 24 24" className="tutor-think-mark h-5 w-5 shrink-0 text-crimson" aria-hidden>
        <path
          fill="currentColor"
          d="M12 1.5c.5 4.9 2.6 7.9 9 10.5-6.4 2.6-8.5 5.6-9 10.5-.5-4.9-2.6-7.9-9-10.5 6.4-2.6 8.5-5.6 9-10.5Z"
        />
      </svg>
      <span key={step} className="tutor-think-text text-[0.9375rem] font-medium text-charcoal-600 dark:text-charcoal-300">
        {STEPS[step]}
      </span>
    </div>
  );
}
