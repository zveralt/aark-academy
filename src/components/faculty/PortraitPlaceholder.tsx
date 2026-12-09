/** Initials on the navy portrait stage, for a teacher whose photo has not been supplied yet. */
export function PortraitPlaceholder({ name }: { name: string }) {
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
      className="absolute inset-0 flex items-center justify-center font-display text-[2.5rem] font-semibold tracking-[-0.02em] text-white/85 sm:text-[3.25rem]"
    >
      {initials}
    </div>
  );
}
