import { useEffect } from 'react';
import { Faculty } from '@/components/sections/Faculty';

export function FacultyPage() {
  useEffect(() => {
    document.title = 'Faculty — Aark Academy';
  }, []);

  return (
    <div className="pt-8">
      <Faculty />
    </div>
  );
}
