import { ArrowDown } from "lucide-react";

import { COPY, EYEBROW, PANEL, Section } from "./section";

const PILLARS = [
  {
    title: "100% Offline Edge Processing",
    text: "All video frames are analyzed directly onboard the satellite. Raw video is never streamed to Earth.",
  },
  {
    title: "Trajectory & Risk Estimation",
    text: "Computes changes in bounding box area (ΔArea) and directional velocity vectors across consecutive frames (Optical Flow / Bounding Box Expansion) to distinguish harmless passing debris from direct collision courses.",
  },
  {
    title: "Autonomous Avoidance + 95%+ Bandwidth Saving",
    text: "When collision risk crosses the safety threshold, the system triggers an immediate local alert for the satellite's guidance/propulsion system and transmits only a lightweight JSON alert packet + one single compressed JPEG snapshot to ground control.",
  },
];

const TRADITIONAL = [
  "Continuous raw video stream",
  "Ground station processing",
  "High latency",
  "~10–30 MB/min bandwidth",
  "High power drain",
];

const VISIONTRACK = [
  "Onboard Edge AI",
  "Real-time local detection",
  "~100–200 ms latency",
  "~50–200 KB/min alert packets",
  "~95%+ Bandwidth Saved",
];

function Flow({ steps, highlight }: { steps: string[]; highlight: boolean }) {
  return (
    <ol className="mt-6 space-y-2">
      {steps.map((step, i) => {
        const last = i === steps.length - 1;
        return (
          <li key={step}>
            <div
              className={`rounded-full border px-5 py-2.5 text-[0.7rem] font-semibold uppercase tracking-[0.06em] backdrop-blur-sm ${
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
      title="From terrestrial VisionTrack AI to an autonomous orbital defense node"
      intro="SpaceBox-01 mounts on the satellite's exterior and makes every decision on board, with no dependence on ground communication."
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
          <h3 className="mt-4 font-display text-base text-foreground/80">Process on the ground</h3>
          <Flow steps={TRADITIONAL} highlight={false} />
        </article>
        <article className={PANEL}>
          <p className={EYEBROW}>VisionTrack: Orbital (SpaceBox-01)</p>
          <h3 className="mt-4 font-display text-base text-ice">Process on board</h3>
          <Flow steps={VISIONTRACK} highlight />
        </article>
      </div>
    </Section>
  );
}
