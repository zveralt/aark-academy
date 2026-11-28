import { useEffect } from 'react';
import { Button } from '@/components/ui/Button';

export function NotFoundPage() {
  useEffect(() => {
    document.title = 'Page not found — Aark Academy';
  }, []);

  return (
    <div className="container-x pb-32 pt-40">
      <span className="eyebrow">404</span>
      <h1 className="h-section mt-6 max-w-3xl">This page is not on the site.</h1>
      <p className="lede mt-6 max-w-xl">The address may be out of date. The programmes and contact pages are available.</p>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Button href="/">Back home</Button>
        <Button href="/courses" variant="outline">View programmes</Button>
      </div>
    </div>
  );
}
