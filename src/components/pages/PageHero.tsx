import type { ReactNode } from 'react';

type PageHeroProps = {
  eyebrow: string;
  title: ReactNode;
  lede: string;
};

export function PageHero({ eyebrow, title, lede }: PageHeroProps) {
  return (
    <header className="container-x pb-4 pt-32 sm:pt-40 lg:pb-8 lg:pt-44">
      <span className="eyebrow">{eyebrow}</span>
      <h1 className="h-section mt-5 max-w-4xl sm:mt-6">{title}</h1>
      <p className="lede mt-5 max-w-2xl sm:mt-6">{lede}</p>
    </header>
  );
}
