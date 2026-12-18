import type { ReactNode } from "react";

type PageHeroProps = {
  eyebrow: string;
  title: ReactNode;
  description: string;
  actions?: ReactNode;
  children?: ReactNode;
};

export function PageHero({ eyebrow, title, description, actions, children }: PageHeroProps) {
  return (
    <section className="mx-auto grid w-[min(1200px,calc(100%-2rem))] items-center gap-10 py-16 md:py-24 lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,0.95fr)]">
      <div>
        <span className="glass inline-flex rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-primary">{eyebrow}</span>
        <h1 className="mt-6 font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl md:text-6xl">{title}</h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">{description}</p>
        {actions && <div className="mt-8 flex flex-wrap gap-4">{actions}</div>}
      </div>
      {children}
    </section>
  );
}
