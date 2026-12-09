import { lazy, Suspense, useEffect, useState } from 'react';
import type { FacultyMember } from '@/data/faculty';

// The profile panel (and framer-motion) only downloads the first time a profile is opened.
const FacultyProfileOverlay = lazy(() => import('./FacultyProfilePanel').then((m) => ({ default: m.FacultyProfileOverlay })));

export function LazyFacultyOverlay({ member, onClose }: { member: FacultyMember | null; onClose: () => void }) {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (member) setLoaded(true);
  }, [member]);
  if (!loaded && !member) return null;
  return (
    <Suspense fallback={null}>
      <FacultyProfileOverlay member={member} onClose={onClose} />
    </Suspense>
  );
}
