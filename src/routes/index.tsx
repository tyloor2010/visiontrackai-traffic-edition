import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, UserRoundPlus } from "lucide-react";
import { useState } from "react";

import moon from "@/assets/moon-astronaut.jpg.asset.json";
import { BenchmarksSection } from "@/components/site/benchmarks-section";
import { ContactDialog } from "@/components/site/contact-dialog";
import { DemoSection } from "@/components/site/demo-section";
import { MobileMenu } from "@/components/site/mobile-menu";
import { NAV } from "@/components/site/nav";
import { SectionBackdrop } from "@/components/site/section-backdrop";
import { ProblemSection } from "@/components/site/problem-section";
import { SiteFooter } from "@/components/site/site-footer";
import { SolutionSection } from "@/components/site/solution-section";
import { SystemSection } from "@/components/site/system-section";
import { TeamSection } from "@/components/site/team-section";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VisionTrack: Orbital — Real-Time Space Debris Detection" },
      {
        name: "description",
        content:
          "VisionTrack: Orbital (SpaceBox-01) is an autonomous offline edge AI vision system for real-time space debris detection and satellite collision avoidance.",
      },
      { property: "og:title", content: "VisionTrack: Orbital — Real-Time Space Debris Detection" },
      {
        property: "og:description",
        content:
          "SpaceBox-01 detects and tracks approaching debris on board the satellite, estimates collision risk and triggers avoidance without waiting for Earth.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const SERVICES = [
  {
    title: "Local Processing",
    text: "All video frames are analyzed in real time directly inside the onboard SpaceBox-01 unit, completely offline at the edge. Raw video is never streamed to Earth, so there is no waiting on ground communication.",
  },
  {
    title: "Risk Estimation",
    text: "Tracks each object's bounding box expansion and direction across consecutive frames to judge whether it is on a direct collision course, then calculates collision probability and time-to-impact.",
  },
  {
    title: "Auto Avoidance",
    text: "When collision probability passes the safety threshold, the system sends an immediate trigger to the satellite's guidance system to start an avoidance maneuver.",
  },
  {
    title: "Bandwidth Saving",
    text: "Only a compact JSON alert packet and a single compressed snapshot are sent to ground control, targeting 95%+ bandwidth savings compared with continuous raw video.",
  },
  {
    title: "Live Telemetry",
    text: "A monitoring dashboard shows the live detection feed, Safe, Warning and Critical states, FPS, latency, bandwidth saved, active tracked objects and the alerts log.",
  },
];

function Index() {
  const [active, setActive] = useState(0);
  const [contactOpen, setContactOpen] = useState(false);
  const service = SERVICES[active] ?? SERVICES[0];
  const go = (step: number) =>
    setActive((current) => (current + step + SERVICES.length) % SERVICES.length);

  return (
    <>
      <main>
        <div
          id="top"
          className="relative isolate flex min-h-screen w-full flex-col overflow-hidden bg-background text-foreground"
        >
          <img
            src={moon.url}
            alt="Astronaut standing on the Moon looking at Earth at night"
            fetchPriority="high"
            className="absolute inset-0 -z-20 h-full w-full object-cover object-[50%_70%]"
          />
          <div className="scrim-top absolute inset-0 -z-10" />
          <div className="scrim-side absolute inset-0 -z-10" />

          {/* vertical guide lines */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 hidden grid-cols-6 md:grid"
          >
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="border-r border-foreground/15" />
            ))}
            <div />
          </div>

          <header className="relative z-20 grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-3 px-[4.7vw] pt-[3.4vw] max-md:pt-6 md:grid-cols-[1fr_auto_1fr]">
            <a href="#top" className="font-display text-[clamp(1rem,1.55vw,1.75rem)] tracking-wide">
              VisionTrack
            </a>
            <nav aria-label="Main" className="hidden items-center gap-[2.7vw] md:flex">
              {NAV.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-[clamp(0.625rem,0.82vw,0.875rem)] font-semibold uppercase tracking-[0.08em] text-foreground/90 transition-colors hover:text-ice"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <a
              href="#demo"
              className="flex items-center gap-2 justify-self-end rounded-full border border-foreground/50 py-[0.45em] pl-[0.5em] pr-[1.4em] text-[clamp(0.625rem,0.82vw,0.875rem)] font-semibold backdrop-blur-sm transition-colors hover:bg-foreground/10"
            >
              <span className="grid size-[2em] place-items-center rounded-full border border-foreground/50">
                <UserRoundPlus className="size-[1em]" />
              </span>
              Live Demo
            </a>
            <MobileMenu onContact={() => setContactOpen(true)} />
          </header>

          <div className="grid flex-1 gap-10 px-[4.7vw] pb-10 pt-[9vw] max-md:pt-14 md:grid-cols-[minmax(0,30vw)_1fr_minmax(0,22.5vw)] md:pb-0">
            <section className="text-glow">
              <h1 className="font-display text-[clamp(1.75rem,2.95vw,3.6rem)] leading-[1.08] text-ice">
                <span className="md:block md:whitespace-nowrap">Real-Time </span>
                <span className="md:block md:whitespace-nowrap">Space Debris </span>
                <span className="md:block">Detection</span>
              </h1>
              <p className="mt-[2.2vw] max-w-[22vw] text-[clamp(0.6rem,0.74vw,0.8rem)] font-semibold uppercase leading-[1.5] tracking-[0.04em] max-md:mt-5 max-md:max-w-xs">
                Autonomous offline edge AI vision system for satellite collision avoidance.
              </p>
              <div className="mt-[2.4vw] flex items-center gap-[2.6vw] text-[clamp(0.625rem,0.82vw,0.875rem)] font-semibold max-md:mt-6 max-md:gap-6">
                <a
                  href="#hardware"
                  className="flex items-center gap-[1.6em] rounded-full border border-foreground/50 py-[0.45em] pl-[0.5em] pr-[2em] backdrop-blur-sm transition-colors hover:bg-foreground/10"
                >
                  <span className="grid size-[2.2em] place-items-center rounded-full border border-foreground/50">
                    <ArrowUpRight className="size-[1.1em]" />
                  </span>
                  SpaceBox-01
                </a>
                <button
                  type="button"
                  onClick={() => setContactOpen(true)}
                  className="flex items-center gap-[0.6em] transition-colors hover:text-ice"
                >
                  Contact Us <ArrowUpRight className="size-[1.4em]" />
                </button>
              </div>
            </section>

            <div className="hidden md:block" />

            <section aria-label="Key features" className="text-glow md:pt-[0.6vw]">
              <h2 className="text-[clamp(0.9rem,1.35vw,1.5rem)] font-medium uppercase tracking-[0.04em]">
                Key Features
              </h2>
              <div aria-live="polite">
                <h3 className="mt-[2.1vw] font-display text-[clamp(0.85rem,1.2vw,1.35rem)] text-ice max-md:mt-5">
                  {active + 1}. {service?.title}
                </h3>
                <p className="mt-[1.9vw] min-h-[8.5em] text-[clamp(0.6rem,0.74vw,0.8rem)] font-semibold uppercase leading-[1.6] tracking-[0.03em] max-md:mt-4">
                  {service?.text}
                </p>
              </div>
              <div className="mt-[1.4vw] flex items-center justify-between max-md:mt-4">
                <div className="flex items-center gap-[0.7vw] max-md:gap-2">
                  {SERVICES.map((item, i) => (
                    <button
                      key={item.title}
                      type="button"
                      aria-label={`Show ${item.title}`}
                      aria-current={i === active}
                      onClick={() => setActive(i)}
                      className={`size-[clamp(0.5rem,0.7vw,0.75rem)] rounded-full border border-foreground transition-colors ${
                        i === active ? "bg-foreground" : "bg-transparent hover:bg-foreground/40"
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-[0.8vw] max-md:gap-3">
                  <button
                    type="button"
                    aria-label="Previous service"
                    onClick={() => go(-1)}
                    className="transition-colors hover:text-ice"
                  >
                    <ArrowLeft className="size-[clamp(1rem,1.5vw,1.6rem)]" strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    aria-label="Next service"
                    onClick={() => go(1)}
                    className="transition-colors hover:text-ice"
                  >
                    <ArrowRight className="size-[clamp(1rem,1.5vw,1.6rem)]" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </section>
          </div>

          <div className="grid items-end px-[4.7vw] pb-[2.2vw] max-md:pb-8 md:grid-cols-[minmax(0,30vw)_1fr_minmax(0,22.5vw)]">
            <div className="hidden md:block" />
            <div className="hidden md:block" />
            <div className="text-glow">
              <p className="font-display text-[clamp(1.5rem,3.1vw,3.7rem)] leading-[1.12]">
                28,000 km/h
              </p>
              <p className="mt-[0.9vw] text-[clamp(0.6rem,0.78vw,0.85rem)] font-medium max-md:mt-2">
                Debris speed in Low Earth Orbit
              </p>
            </div>
          </div>
        </div>
        <SectionBackdrop>
          <ProblemSection />
          <SolutionSection />
          <SystemSection />
          <DemoSection />
          <BenchmarksSection />
          <TeamSection />
        </SectionBackdrop>
      </main>
      <SiteFooter onContact={() => setContactOpen(true)} />
      <ContactDialog open={contactOpen} onOpenChange={setContactOpen} />
    </>
  );
}
