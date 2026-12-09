import { Check } from 'lucide-react';

/** Radio/checkbox rendered as a large tappable card (native input kept for a11y). */
export function ChoiceOption({
  type,
  name,
  label,
  checked,
  onChange,
}: {
  type: 'radio' | 'checkbox';
  name: string;
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label
      className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-[0.9375rem] font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-crimson has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-offwhite dark:has-[:focus-visible]:ring-offset-charcoal-900 ${
        checked
          ? 'border-crimson/60 bg-crimson/[0.07] text-charcoal-900 dark:bg-crimson/10 dark:text-white'
          : 'border-charcoal-900/15 bg-white/70 text-charcoal-800 hover:border-crimson/40 dark:border-white/15 dark:bg-charcoal-800/40 dark:text-charcoal-100'
      }`}
    >
      <input type={type} name={name} checked={checked} onChange={onChange} className="sr-only" />
      <span
        aria-hidden
        className={`grid h-5 w-5 shrink-0 place-items-center border ${type === 'radio' ? 'rounded-full' : 'rounded-md'} ${
          checked ? 'border-crimson-600 bg-crimson-600 text-white' : 'border-charcoal-900/30 dark:border-white/30'
        }`}
      >
        {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
      </span>
      {label}
    </label>
  );
}
