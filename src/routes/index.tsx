import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, UserRoundPlus } from "lucide-react";
import { useState } from "react";

import { CityVideo } from "@/components/site/city-video";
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
      { title: "VisionTrack: Traffic — Traffic Regulation & Management" },
      {
        name: "description",
        content:
          "VisionTrack: Traffic brings camera sources, traffic observations and incident reviews into one management dashboard, with a Vision Box concept for connected road monitoring.",
      },
      { property: "og:title", content: "VisionTrack: Traffic — Traffic Regulation & Management" },
      {
        property: "og:description",
        content:
          "Manage traffic sources, record road activity and review incidents in one place. Explore the Vision Box concept for local camera processing and connected traffic regulation.",
      },
      { property: "og:type", content: "website" },
      {
        property: "og:url",
        content: "https://tyloor2010.github.io/visiontrackai-traffic-regulation-edition/",
      },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "canonical",
        href: "https://tyloor2010.github.io/visiontrackai-traffic-regulation-edition/",
      },
    ],
  }),
  component: Index,
});

const SERVICES = [
  {
    title: "Local Processing",
    text: "Vision Box analyzes camera footage at the junction. Only traffic metadata and selected snapshots travel to the control centre, with local buffering when the connection drops.",
  },
  {
    title: "Vehicle Tracking",
    text: "Cars, buses, trucks, motorcycles and pedestrians are identified and followed with a persistent track ID. Each journey through the frame is counted once.",
  },
  {
    title: "Violation Review",
    text: "Red-light crossings, wrong-way driving, speeding and prohibited stops are flagged with time, location and image evidence for an operator to review.",
  },
  {
    title: "Traffic Flow",
    text: "Lane-by-lane counts, average speeds and queue patterns help operators understand where traffic is building up and plan signal timing changes.",
  },
  {
    title: "Central Monitoring",
    text: "One central view brings together camera health, junction activity and incident alerts. Human review remains part of the enforcement workflow.",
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
          className="relative isolate flex min-h-svh w-full flex-col overflow-hidden bg-background text-foreground"
        >
          <CityVideo />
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

          <header className="relative z-20 grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-2 sm:gap-x-3 px-[4.7vw] pt-[3.4vw] max-md:pt-6 md:grid-cols-[1fr_auto_1fr]">
            <a
              href="#top"
              className="min-w-0 font-display text-[clamp(1rem,1.55vw,1.75rem)] tracking-wide max-sm:text-[0.8125rem]"
            >
              VisionTrack
            </a>
            <nav aria-label="Main" className="hidden items-center gap-[2vw] md:flex">
              {NAV.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-xs lg:text-sm font-semibold uppercase tracking-[0.08em] text-foreground/90 transition-colors hover:text-ice"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <Link
              to="/dashboard"
              className="flex items-center gap-2 max-sm:gap-1 justify-self-end rounded-full border border-foreground/50 py-[0.45em] pl-[0.5em] pr-[1.4em] text-xs lg:text-sm max-sm:text-[0.6875rem] max-sm:pr-3 font-semibold backdrop-blur-sm transition-colors hover:bg-foreground/10"
            >
              <span className="grid size-[2em] place-items-center rounded-full border border-foreground/50">
                <UserRoundPlus className="size-[1em]" />
              </span>
              Dashboard
            </Link>
            <MobileMenu onContact={() => setContactOpen(true)} />
          </header>

          <div className="grid flex-1 gap-10 px-[4.7vw] pb-10 pt-[9vw] max-md:pt-14 md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)_minmax(0,1fr)] md:pb-0">
            <section className="text-glow min-w-0">
              <h1 className="font-display text-[clamp(1.75rem,2.95vw,3.6rem)] leading-[1.08] text-ice">
                <span className="md:block ">Real-Time </span>
                <span className="md:block ">Traffic Flow </span>
                <span className="md:block">Monitoring</span>
              </h1>
              <p className="mt-[2.2vw] max-w-sm text-[0.8125rem] lg:text-sm font-semibold uppercase leading-[1.5] tracking-[0.04em] max-md:mt-5 max-md:max-w-xs">
                Connected road intelligence. Local processing. A clearer view of every junction.
              </p>
              <div className="mt-[2.4vw] flex items-center gap-[2.6vw] text-xs lg:text-sm font-semibold max-md:mt-6 max-md:gap-6">
                <a
                  href="#hardware"
                  className="flex items-center gap-[1.6em] rounded-full border border-foreground/50 py-[0.45em] pl-[0.5em] pr-[2em] backdrop-blur-sm transition-colors hover:bg-foreground/10"
                >
                  <span className="grid size-[2.2em] place-items-center rounded-full border border-foreground/50">
                    <ArrowUpRight className="size-[1.1em]" />
                  </span>
                  Vision Box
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

            <section aria-label="Key features" className="text-glow min-w-0 md:pt-[0.6vw]">
              <h2 className="text-[clamp(0.9rem,1.35vw,1.5rem)] font-medium uppercase tracking-[0.04em]">
                Key Features
              </h2>
              <div aria-live="polite">
                <h3 className="mt-[2.1vw] font-display text-[clamp(0.85rem,1.2vw,1.35rem)] text-ice max-md:mt-5">
                  {active + 1}. {service?.title}
                </h3>
                <p className="mt-[1.9vw] min-h-[10em] text-[0.8125rem] lg:text-sm font-semibold uppercase leading-[1.6] tracking-[0.03em] max-md:mt-4">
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

          <div className="grid items-end px-[4.7vw] pb-[2.2vw] max-md:pb-24 md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)_minmax(0,1fr)]">
            <div className="hidden md:block" />
            <div className="hidden md:block" />
            <div className="text-glow min-w-0">
              <p className="font-display text-[clamp(1.5rem,3.1vw,3.7rem)] leading-[1.12]">
                Every lane.
              </p>
              <p className="mt-[0.9vw] text-xs lg:text-sm font-medium max-md:mt-2">
                One connected view of your city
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
