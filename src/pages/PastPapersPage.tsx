import { useEffect } from 'react';
import { PageHero } from '@/components/pages/PageHero';
import { PaperHub } from '@/components/pastPapers/PaperHub';

/** Sets title, meta description, canonical and JSON-LD; restores on unmount. */
function usePageSeo() {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Past Paper Hub — Aark Academy';

    const description =
      'Find Cambridge O Level, IGCSE and AS & A Level past papers, mark schemes and examiner reports by subject, year and session.';
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const prevDescription = meta?.content;
    if (meta) meta.content = description;

    const url = `${window.location.origin}/past-papers`;

    const ld = document.createElement('script');
    ld.type = 'application/ld+json';
    ld.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Past Paper Hub',
      description,
      url,
      isPartOf: { '@type': 'WebSite', name: 'Aark Academy', url: window.location.origin },
      about: ['Cambridge O Level', 'Cambridge IGCSE', 'Cambridge International AS & A Level'],
    });
    document.head.appendChild(ld);

    return () => {
      document.title = prevTitle;
      if (meta && prevDescription !== undefined) meta.content = prevDescription;
      ld.remove();
    };
  }, []);
}

export function PastPapersPage() {
  usePageSeo();
  return (
    <div className="pb-24">
      <PageHero
        eyebrow="Past Paper Hub"
        title={
          <>
            Practise with <span className="accent-serif text-crimson">past papers.</span>
          </>
        }
        lede="Question papers, mark schemes and examiner reports for Cambridge O Level, IGCSE and AS & A Level — filter by level and session."
      />
      <div className="container-x mt-10">
        <PaperHub />
      </div>
    </div>
  );
}

export default PastPapersPage;
