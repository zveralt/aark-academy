/** Initials on the navy portrait stage, for a teacher whose photo has not been supplied yet. */
export function PortraitPlaceholder({ name, small = false }: { name: string; small?: boolean }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0]!.toUpperCase())
    .slice(0, 2)
    .join('');

  return (
    <div
      role="img"
      aria-label={`${name} (photo coming soon)`}
      className={`absolute inset-0 flex items-center justify-center font-display font-semibold tracking-[-0.02em] text-white/85 ${small ? 'text-[0.75rem]' : 'text-[2.5rem] sm:text-[3.25rem]'}`}
    >
      {initials}
    </div>
  );
}
