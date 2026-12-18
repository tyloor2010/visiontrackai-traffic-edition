import { BulletList, EYEBROW, PANEL, Section } from "./section";

const PROBLEMS = [
  {
    metric: "Blind spots",
    caption: "Cameras record. Operators still have to interpret.",
    title: "Unstructured Road Footage",
    points: [
      "Existing CCTV cameras capture the road without turning footage into lane counts, speeds or clear traffic conditions.",
      "Manual monitoring makes it difficult to follow every vehicle across busy junctions.",
      "Incidents can go unnoticed until someone reviews the recording.",
    ],
  },
  {
    metric: "Delayed action",
    caption: "Congestion grows before the control room can respond",
    title: "Disconnected Decisions",
    points: [
      "Traffic information spread across separate cameras makes it harder to spot sudden queues and blocked lanes.",
      "Signal timing needs current road conditions, not just a fixed schedule.",
    ],
  },
  {
    metric: "Heavy streams",
    caption: "Full video from every camera strains the network",
    title: "Network & Evidence Gaps",
    points: [
      "Sending every high-resolution frame to a central server consumes bandwidth and adds processing delays.",
      "A dropped connection should not mean losing the time, place and images needed to review an incident.",
    ],
  },
];

export function ProblemSection() {
  return (
    <Section
      id="problem"
      index="01"
      label="Problem"
      title="Busy roads need more than another camera"
      intro="The footage is already there. The challenge is turning it into information that traffic teams can use."
    >
      <div className="mt-12 grid gap-5 lg:grid-cols-3">
        {PROBLEMS.map((problem, i) => (
          <article key={problem.title} className={PANEL}>
            <p className={EYEBROW}>Constraint 0{i + 1}</p>
            <p className="mt-6 font-display text-[clamp(1.6rem,2.4vw,2.6rem)] leading-tight">
              {problem.metric}
            </p>
            <p className="mt-3 text-[0.8125rem] font-semibold uppercase tracking-[0.06em] text-foreground/75">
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
