import { useState } from "react";
import { ArrowUpRight, Camera, Check, Radio } from "lucide-react";

import tracking from "@/assets/traffic-tracking.png.asset.json";
import density from "@/assets/traffic-density.jpg.asset.json";
import interchange from "@/assets/traffic-interchange.jpg.asset.json";

import { COPY, EYEBROW, GLASS, PANEL, PILL, Section } from "./section";

const VIEWS = [
  {
    label: "Vehicle tracking",
    image: tracking.url,
    alt: "Reference camera image with vehicle and pedestrian detection boxes",
    title: "Follow the vehicle, not just the frame",
    note: "Supplied reference image · detection boxes are part of the image, not live analysis.",
    state: "Tracking workflow",
    details: ["Persistent track ID", "Vehicle classification", "Lane entry / exit counts"],
    metrics: [
      { label: "Objects", value: "Vehicles" },
      { label: "Method", value: "Track IDs" },
      { label: "Processing", value: "At the edge" },
    ],
  },
  {
    label: "Traffic density",
    image: density.url,
    alt: "Reference road images showing tracked vehicles and pedestrians in city traffic",
    title: "A clearer picture of road demand",
    note: "Supplied reference images · no live counts or measured traffic speeds are available.",
    state: "Flow analysis",
    details: ["Lane-by-lane demand", "Average calibrated speed", "Queue and congestion trends"],
    metrics: [
      { label: "Coverage", value: "Per lane" },
      { label: "Measure", value: "Flow" },
      { label: "Compare", value: "Over time" },
    ],
  },
  {
    label: "Incident review",
    image: interchange.url,
    alt: "Connected highway interchange illustrating the traffic monitoring concept",
    title: "Keep the evidence together",
    note: "Concept illustration · this is not an actual violation record or a connected camera feed.",
    state: "Review workflow",
    details: [
      "Event image + plate crop",
      "Time and junction location",
      "Human verification before confirmation",
    ],
    metrics: [
      { label: "Evidence", value: "Snapshots" },
      { label: "Review", value: "By operator" },
      { label: "Delivery", value: "Event packet" },
    ],
  },
] as const;

export function DemoSection() {
  const [active, setActive] = useState(0);
  const [showPacket, setShowPacket] = useState(false);
  const view = VIEWS[active] ?? VIEWS[0];
  return (
    <Section
      id="demo"
      index="04"
      label="Traffic Preview"
      title="A closer look at the road"
      intro="Explore vehicle tracking, traffic density and the evidence review workflow. This is an illustrative preview using your reference images, not a live camera connection."
    >
      <div className="mt-10 flex flex-wrap gap-3" role="group" aria-label="Traffic preview views">
        {VIEWS.map((item, i) => (
          <button
            key={item.label}
            type="button"
            aria-pressed={i === active}
            onClick={() => {
              setActive(i);
              setShowPacket(false);
            }}
            className={`${PILL} ${i === active ? "border-ice bg-foreground/10 text-ice" : "text-foreground/65"}`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className={`${GLASS} min-w-0 p-3`}>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-2 pb-3 pt-1">
            <p className={`${EYEBROW} flex items-center gap-2`}>
              <Camera className="size-4 shrink-0" /> Reference imagery
            </p>
            <p className={`${EYEBROW} text-foreground/45`}>Preview only</p>
          </div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-foreground/15 bg-background">
            <img
              src={view.image}
              alt={view.alt}
              loading="lazy"
              width={768}
              height={480}
              className="size-full object-cover"
            />
          </div>
          <p
            className="px-2 pt-3 font-mono text-xs leading-relaxed text-foreground/65"
            aria-live="polite"
          >
            {view.note}
          </p>
        </div>
        <div className="grid content-start gap-5">
          <div className={GLASS} aria-live="polite">
            <p className={EYEBROW}>Selected workflow</p>
            <p className="mt-4 inline-block rounded-full border border-ice/50 px-4 py-2 font-mono text-xs text-ice">
              {view.state}
            </p>
            <h3 className="mt-6 font-display text-lg leading-relaxed text-ice">{view.title}</h3>
            <ul className="mt-5 space-y-4 border-t border-foreground/15 pt-5">
              {view.details.map((detail) => (
                <li
                  key={detail}
                  className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 text-xs leading-relaxed text-foreground/80"
                >
                  <Check className="mt-0.5 size-3 text-ice" />
                  {detail}
                </li>
              ))}
            </ul>
          </div>
          <div className={`${GLASS} grid grid-cols-[auto_minmax(0,1fr)] gap-4`}>
            <Radio className="size-5 text-foreground/50" />
            <div>
              <p className={EYEBROW}>Connection status</p>
              <p className="mt-3 font-mono text-xs text-foreground/70">No devices connected</p>
              <p className="mt-2 text-xs leading-relaxed text-foreground/50">
                Live data requires a configured Vision Box and camera source.
              </p>
            </div>
          </div>
        </div>
      </div>
      <dl className="mt-5 grid gap-5 sm:grid-cols-3">
        {view.metrics.map((item) => (
          <div key={item.label} className={`${PANEL} min-w-0`}>
            <dt className={EYEBROW}>{item.label}</dt>
            <dd className="mt-3 font-display text-lg text-ice">{item.value}</dd>
          </div>
        ))}
      </dl>
      <div className={`${GLASS} mt-10`}>
        <div className="grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <p className={EYEBROW}>Evidence hand-off</p>
            <h3 className="mt-3 font-display text-base text-ice">
              Small packet. Complete context.
            </h3>
            <p className={`${COPY} mt-4 max-w-2xl`}>
              An event record groups the track, junction, event type and evidence references. The
              example below shows its shape, not a real incident.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowPacket(!showPacket)}
            aria-expanded={showPacket}
            aria-controls="example-event-packet"
            className={`${PILL} w-fit`}
          >
            {showPacket ? "Hide example" : "View example packet"}
            <ArrowUpRight className="size-4" />
          </button>
        </div>
        {showPacket && (
          <pre
            id="example-event-packet"
            className="mt-6 max-w-full overflow-x-auto rounded-xl border border-foreground/15 p-4 font-mono text-xs leading-loose text-ice"
          >
            {JSON.stringify(
              {
                example_only: true,
                device_id: "VISION-BOX-DEMO",
                track_id: "TRACK-DEMO",
                junction: "Example junction",
                event_type: "suspected_red_light_crossing",
                timestamp: "Provided by the device",
                evidence: {
                  scene_image: "Event snapshot reference",
                  plate_crop: "Plate image reference",
                  plate_text: "Requires OCR verification",
                },
                review_status: "pending_human_review",
              },
              null,
              2,
            )}
          </pre>
        )}
      </div>
    </Section>
  );
}
