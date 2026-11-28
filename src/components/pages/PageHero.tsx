import type { ReactNode } from 'react';

type PageHeroProps = {
  eyebrow: string;
  title: ReactNode;
  lede: string;
};

export function PageHero({ eyebrow, title, lede }: PageHeroProps) {
  return (
    <header className="container-x pb-4 pt-36 sm:pt-40 lg:pb-8 lg:pt-44">
      <span className="eyebrow">{eyebrow}</span>
      <h1 className="h-section mt-6 max-w-4xl">{title}</h1>
      <p className="lede mt-6 max-w-2xl">{lede}</p>
    </header>
  );
}
