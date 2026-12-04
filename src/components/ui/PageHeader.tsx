import type { ReactNode } from "react";

export function PageHeader({ label, title, intro, children }: { label: string; title: ReactNode; intro?: ReactNode; children?: ReactNode }) {
  return (
    <header className="container-site pt-12 pb-10 md:pt-16">
      <p className="label mb-5 flex items-center gap-3 text-muted">
        <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 bg-accent" />
        {label}
      </p>
      <h1 className="text-d1">{title}</h1>
      {intro && <div className="measure mt-5 text-[18px] text-text md:text-[19px]">{intro}</div>}
      {children}
    </header>
  );
}
