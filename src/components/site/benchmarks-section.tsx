import { COPY, EYEBROW, PANEL, Section } from "./section";

const BENCHMARKS = [
  {
    value: "Edge-first",
    label: "Local Processing",
    text: "Measure detection-to-alert latency on the selected hardware and camera streams.",
  },
  {
    value: "Metadata",
    label: "Network Efficiency",
    text: "Compare event packets and snapshots with full video streaming during a field pilot.",
  },
  {
    value: "Per lane",
    label: "Traffic Accuracy",
    text: "Validate vehicle counts, direction and calibrated speed against reviewed footage.",
  },
  {
    value: "Human review",
    label: "Evidence Quality",
    text: "Check event images and Arabic / English plate recognition in daylight, rain and at night.",
  },
];

const SCALE = [
  {
    title: "Adaptive Signal Timing",
    text: "Use queue lengths and lane demand to recommend signal timing changes, subject to approved controller integration.",
  },
  {
    title: "City-wide Operations",
    text: "Bring multiple junctions into one view with camera health, incident alerts and historical traffic comparisons.",
  },
];

export function BenchmarksSection() {
  return (
    <Section
      id="benchmarks"
      index="05"
      label="Benchmarks"
      title="What a field pilot needs to prove"
      intro="Validation goals, not measured results. Performance depends on hardware, camera placement and local road conditions."
    >
      <div className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {BENCHMARKS.map((item) => (
          <article key={item.label} className={PANEL}>
            <p className={EYEBROW}>{item.label}</p>
            <p className="mt-5 font-display text-[clamp(1.2rem,1.7vw,1.8rem)] leading-tight">
              {item.value}
            </p>
            <p className={`${COPY} mt-4`}>{item.text}</p>
          </article>
        ))}
      </div>

      <p className={`${EYEBROW} mt-16`}>Beyond a single junction</p>
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {SCALE.map((item) => (
          <article key={item.title} className={PANEL}>
            <h3 className="font-display text-base leading-snug text-ice">{item.title}</h3>
            <p className={`${COPY} mt-4`}>{item.text}</p>
          </article>
        ))}
      </div>
    </Section>
  );
}
