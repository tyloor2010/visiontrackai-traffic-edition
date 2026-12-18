import type { ReactNode } from "react";

/** Open column: a thin top rule, no box, like the first screen. */
export const PANEL = "border-t border-foreground/30 pt-6 text-glow";
/** Frosted glass surface for the dashboard, like the first screen's scroll circle. */
export const GLASS =
  "rounded-[1.75rem] border border-foreground/30 bg-background/45 p-5 sm:p-6 backdrop-blur-md";
export const EYEBROW = "text-xs font-semibold uppercase tracking-[0.08em] text-foreground/70";
/** Small uppercase copy, the same voice as the first screen's supporting text. */
export const COPY =
  "text-[0.8125rem] lg:text-sm font-semibold uppercase leading-[1.65] tracking-[0.04em] text-foreground/90";
export const PILL =
  "inline-flex items-center justify-center gap-3 rounded-full border border-foreground/50 min-h-11 px-5 py-2.5 text-sm font-semibold backdrop-blur-sm transition-colors hover:bg-foreground/10";

interface SectionProps {
  id: string;
  index: string;
  label: string;
  title: string;
  intro?: string;
  children: ReactNode;
}

export function Section({ id, index, label, title, intro, children }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="relative isolate overflow-hidden px-[4.7vw] py-16 max-md:px-5 md:min-h-screen md:py-[7vw]"
    >
      <div className="scrim-section absolute inset-0 -z-10" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 hidden grid-cols-6 md:grid"
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="border-r border-foreground/15" />
        ))}
        <div />
      </div>
      <div className="relative min-w-0">
        <p className="text-glow text-[clamp(0.9rem,1.35vw,1.5rem)] font-medium uppercase tracking-[0.04em]">
          {index}. {label}
        </p>
        <h2
          id={`${id}-title`}
          className="text-glow mt-[1.6vw] max-w-[62rem] font-display text-[clamp(1.6rem,2.95vw,3.6rem)] leading-[1.08] text-ice max-md:mt-4"
        >
          {title}
        </h2>
        {intro ? (
          <p className={`${COPY} text-glow mt-[2vw] max-w-[30rem] max-md:mt-5`}>{intro}</p>
        ) : null}
        {children}
      </div>
    </section>
  );
}

export function BulletList({ items }: { items: ReactNode[] }) {
  return (
    <ul className={`${COPY} mt-5 space-y-3`}>
      {items.map((item, i) => (
        <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
          <span aria-hidden className="mt-[0.5em] size-1.5 rounded-full border border-foreground" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
