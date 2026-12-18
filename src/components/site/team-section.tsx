import { ArrowUpRight } from "lucide-react";

import { COPY, EYEBROW, GLASS, PILL, Section, PANEL } from "./section";

const TEAM = [
  {
    name: "Mohamed Nasser",
    text: "Project Leader — designed and built the entire website from scratch: the look, the interface, and every page and feature on it. Everything you see here went through his hands.",
  },
  {
    name: "Alaa Hani",
    text: "A valued member of the VisionTrack team — a name that deserves special recognition in this project's journey. We proudly celebrate her place alongside the team, with sincere appreciation for her contribution to a shared ambition: technology that makes a difference in people's lives.",
  },
  {
    name: "Youssef Salama",
    text: "Team leader of the first version — he came up with the original idea and started this project in its first year, leading the team alongside Mohamed Nasser. The idea this whole build is built on is his.",
  },
];

export function TeamSection() {
  return (
    <Section
      id="team"
      index="06"
      label="Team"
      title="The people behind VisionTrack"
      intro="This idea has been developed for the second consecutive year by:"
    >
      <div className="mt-12 grid gap-x-5 gap-y-10 md:grid-cols-2">
        {TEAM.map((member) => (
          <article key={member.name} className={PANEL}>
            <h3 className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 font-display text-[clamp(1.05rem,1.4vw,1.5rem)] leading-snug text-ice">
              <span aria-hidden className="size-2 rounded-full border border-foreground" />
              {member.name}
            </h3>
            <p className={`${COPY} mt-4 max-w-[34rem]`}>{member.text}</p>
          </article>
        ))}
      </div>

      <aside
        aria-label="About this version"
        className={`${GLASS} mt-16 grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_auto]`}
      >
        <div className="min-w-0">
          <p className={EYEBROW}>Traffic Edition · Vision Box</p>
          <p className={`${COPY} mt-4 max-w-[44rem]`}>
            This edition brings VisionTrack to the road: traffic monitoring, local camera processing
            and a central view of city operations. Explore the original project at
            visiontrackai.site.
          </p>
        </div>
        <a href="https://visiontrackai.site" target="_blank" rel="noopener" className={PILL}>
          visiontrackai.site <ArrowUpRight className="size-4" />
        </a>
      </aside>
    </Section>
  );
}
