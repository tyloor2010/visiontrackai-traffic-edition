import { BulletList, EYEBROW, PANEL, Section } from "./section";

const PROBLEMS = [
  {
    metric: "< 10 cm",
    caption: "Fragments ground radar largely cannot track",
    title: "Unmonitored Micro-Debris",
    points: [
      "Millions of small metallic fragments orbit Earth at ~28,000 km/h.",
      "Ground-based radars typically track objects larger than ~10 cm, leaving smaller, destructive fragments largely untracked.",
      "A single impact can disable or destroy a satellite, contributing to Kessler Syndrome.",
    ],
  },
  {
    metric: "Tens of km",
    caption: "Unmonitored travel for every few seconds of lag",
    title: "Communication Latency",
    points: [
      "Streaming continuous video to ground stations for analysis introduces delays that are often too slow for real-time collision avoidance maneuvers.",
      "Seconds of lag at 28,000 km/h translates to tens of kilometers of unmonitored travel.",
    ],
  },
  {
    metric: "10–30 MB",
    caption: "Per minute of continuous raw video downlink",
    title: "Power & Bandwidth Constraints",
    points: [
      "Continuous HD video downlink consumes excessive battery reserves and costly RF bandwidth.",
      "This is especially critical for small satellites (CubeSats).",
    ],
  },
];

export function ProblemSection() {
  return (
    <Section
      id="problem"
      index="01"
      label="Problem"
      title="Low Earth Orbit is crowded, fast and mostly unwatched"
      intro="Three operational constraints stand between today's satellites and reliable collision avoidance."
    >
      <div className="mt-12 grid gap-5 lg:grid-cols-3">
        {PROBLEMS.map((problem, i) => (
          <article key={problem.title} className={PANEL}>
            <p className={EYEBROW}>Constraint 0{i + 1}</p>
            <p className="mt-6 font-display text-[clamp(1.6rem,2.4vw,2.6rem)] leading-none">
              {problem.metric}
            </p>
            <p className="mt-3 text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-foreground/75">
              {problem.caption}
            </p>
            <h3 className="mt-8 border-t border-foreground/15 pt-6 font-display text-base text-ice">
              {problem.title}
            </h3>
            <BulletList items={problem.points} />
          </article>
        ))}
      </div>
    </Section>
  );
}
