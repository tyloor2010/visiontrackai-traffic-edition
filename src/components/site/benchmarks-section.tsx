import { COPY, EYEBROW, PANEL, Section } from "./section";

const BENCHMARKS = [
  {
    value: "100–200 ms",
    label: "Latency",
    text: "From object appearance in the frame to alert / actuator trigger.",
  },
  {
    value: "~95%+",
    label: "Bandwidth Reduction",
    text: "~10–30 MB/min raw video vs. ~50–200 KB/min alert packets.",
  },
  {
    value: "Stable FPS",
    label: "Real-time Stability",
    text: "Consistent edge FPS without frame drops.",
  },
  {
    value: "Safe vs. Direct",
    label: "Classification Reliability",
    text: "Distinguishing lateral safe passes from direct approaching trajectories under solar glare / darkness.",
  },
];

const SCALE = [
  {
    title: "EVA Astronaut Safety",
    text: "Monitoring astronauts and floating tools during spacewalks.",
  },
  {
    title: "Autonomous Hull & Solar Panel Inspection",
    text: "Detecting micro-cracks or micrometeoroid damage on external spacecraft surfaces.",
  },
];

export function BenchmarksSection() {
  return (
    <Section
      id="benchmarks"
      index="05"
      label="Benchmarks"
      title="Target engineering benchmarks and what comes next"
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

      <p className={`${EYEBROW} mt-16`}>Scalability Beyond Debris</p>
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
