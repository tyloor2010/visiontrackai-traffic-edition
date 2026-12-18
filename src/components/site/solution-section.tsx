import { ArrowDown } from "lucide-react";

import { COPY, EYEBROW, PANEL, Section } from "./section";

const PILLARS = [
  {
    title: "Process at the junction",
    text: "Vision Box receives existing IP camera streams and runs vehicle detection locally. A temporary connection loss does not stop local analysis.",
  },
  {
    title: "Understand movement",
    text: "Persistent vehicle IDs support lane counts, direction checks and traffic flow analysis. Calibrated road distances are required before estimating speed.",
  },
  {
    title: "Send evidence, not every frame",
    text: "Compact event packets and selected snapshots reach the central dashboard. Operators review the evidence before a violation is confirmed.",
  },
];

const TRADITIONAL = [
  "Continuous raw video stream",
  "Central video processing",
  "Network-dependent response",
  "High bandwidth demand",
  "Gaps when disconnected",
];

const VISIONTRACK = [
  "Local Vision Box processing",
  "Vehicle detection & tracking",
  "Lane counts & event detection",
  "Metadata + evidence snapshots",
  "Buffered during connection loss",
];

function Flow({ steps, highlight }: { steps: string[]; highlight: boolean }) {
  return (
    <ol className="mt-6 space-y-2">
      {steps.map((step, i) => {
        const last = i === steps.length - 1;
        return (
          <li key={step}>
            <div
              className={`rounded-full border px-5 py-2.5 text-[0.8125rem] font-semibold uppercase tracking-[0.06em] backdrop-blur-sm ${
                highlight && last
                  ? "border-safe/60 text-safe"
                  : highlight
                    ? "border-foreground/60 text-foreground"
                    : "border-foreground/30 text-foreground/75"
              }`}
            >
              {step}
            </div>
            {last ? null : (
              <ArrowDown
                aria-hidden
                className="mx-auto mt-2 size-4 text-foreground/40"
                strokeWidth={1.5}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function SolutionSection() {
  return (
    <Section
      id="solution"
      index="02"
      label="Solution"
      title="From road footage to informed decisions"
      intro="Existing cameras. A local Vision Box. One central view. A practical architecture built around the roads you already operate."
    >
      <div className="mt-12 grid gap-5 lg:grid-cols-3">
        {PILLARS.map((pillar, i) => (
          <article key={pillar.title} className={PANEL}>
            <p className={EYEBROW}>0{i + 1}</p>
            <h3 className="mt-5 font-display text-base leading-snug text-ice">{pillar.title}</h3>
            <p className={`${COPY} mt-4`}>{pillar.text}</p>
          </article>
        ))}
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <article className={PANEL}>
          <p className={EYEBROW}>Traditional Approach</p>
          <h3 className="mt-4 font-display text-base text-foreground/80">
            Send every frame to the centre
          </h3>
          <Flow steps={TRADITIONAL} highlight={false} />
        </article>
        <article className={PANEL}>
          <p className={EYEBROW}>VisionTrack: Traffic (Vision Box)</p>
          <h3 className="mt-4 font-display text-base text-ice">Understand the road locally</h3>
          <Flow steps={VISIONTRACK} highlight />
        </article>
      </div>
    </Section>
  );
}
