import { useState } from "react";

import { COPY, BulletList, EYEBROW, PANEL, Section } from "./section";

const HARDWARE = {
  edge: {
    tab: "At the junction",
    heading: "Vision Box · Proposed edge hardware",
    items: [
      {
        name: "Processing unit",
        text: "NVIDIA Jetson Orin Nano / NX, a Raspberry Pi with an AI accelerator, or a suitable GPU-equipped mini PC. Hardware is selected after stream and model testing.",
      },
      {
        name: "Camera connection",
        text: "Existing CCTV / IP cameras connect through RTSP. A weather-resistant IP65 enclosure protects the road-side processing unit.",
      },
      {
        name: "Connection & buffer",
        text: "Ethernet or 4G / 5G carries event metadata and snapshots. Local caching preserves queued events during a connection loss.",
      },
    ],
  },
  centre: {
    tab: "Control centre",
    heading: "Central platform · Proposed operations layer",
    items: [
      {
        name: "Traffic overview",
        text: "Bring device health, lane counts, average speeds and congestion trends together for traffic operators.",
      },
      {
        name: "Evidence review",
        text: "Store the event image, plate crop, timestamp and junction location together. An operator reviews suspected violations before confirmation.",
      },
      {
        name: "Alerts & coordination",
        text: "Highlight sudden queues, accidents and camera outages. Signal control requires a separately approved connection to road infrastructure.",
      },
    ],
  },
} as const;
type HardwareKey = keyof typeof HARDWARE;
const KEYS: HardwareKey[] = ["edge", "centre"];
const STAGES = [
  {
    title: "Capture & prepare",
    items: [
      "Receive RTSP camera frames locally and prepare resolution and contrast for the model.",
      "Define lane regions, permitted directions and stop lines for each camera view.",
    ],
  },
  {
    title: "Detect & track",
    items: [
      "Proposed pipeline: YOLO with ByteTrack or BoT-SORT for persistent vehicle IDs.",
      "Classify cars, buses, trucks, motorcycles and pedestrians without recounting the same track.",
    ],
  },
  {
    title: "Analyse & flag",
    items: [
      "Measure lane flow and check configured red-light, wrong-way and prohibited-stop conditions.",
      "Estimate speed only after road-distance calibration. Read Arabic / English plate crops with a validated OCR model.",
    ],
  },
  {
    title: "Send & review",
    items: [
      "Send lightweight metadata and selected evidence images instead of continuous raw video.",
      "Queue events locally while offline and present suspected violations for human verification.",
    ],
  },
];

export function SystemSection() {
  const [hardware, setHardware] = useState<HardwareKey>("edge");
  return (
    <Section
      id="system"
      index="03"
      label="System"
      title="One Vision Box. A connected control centre."
      intro="The proposed system separates local camera processing from central traffic operations. Hardware and camera connections are not enabled in this preview."
    >
      <div id="hardware" className="mt-12 scroll-mt-10">
        <div className="grid gap-4 sm:flex sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className={EYEBROW}>Hardware Layer</p>
            <h3 className="mt-3 font-display text-xl text-foreground">Vision Box</h3>
          </div>
          <div
            role="tablist"
            aria-label="Hardware specification"
            className="inline-flex w-fit rounded-full border border-foreground/30 p-1"
          >
            {KEYS.map((key) => (
              <button
                key={key}
                id={`hardware-tab-${key}`}
                aria-controls={`hardware-panel-${key}`}
                type="button"
                role="tab"
                aria-selected={hardware === key}
                onClick={() => setHardware(key)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${hardware === key ? "bg-foreground text-background" : "text-foreground/75 hover:text-foreground"}`}
              >
                {HARDWARE[key].tab}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-6 grid">
          {KEYS.map((key) => {
            const spec = HARDWARE[key];
            const shown = hardware === key;
            return (
              <div
                key={key}
                id={`hardware-panel-${key}`}
                role="tabpanel"
                aria-labelledby={`hardware-tab-${key}`}
                aria-hidden={!shown}
                className={`${PANEL} col-start-1 row-start-1 transition-opacity duration-300 ${shown ? "opacity-100" : "invisible opacity-0"}`}
              >
                <h4 className="font-display text-sm text-ice">{spec.heading}</h4>
                <div className="mt-6 grid gap-6 md:grid-cols-3">
                  {spec.items.map((item, i) => (
                    <div key={item.name} className="border-t border-foreground/15 pt-5">
                      <p className={EYEBROW}>
                        0{i + 1} · {item.name}
                      </p>
                      <p className={`${COPY} mt-3`}>{item.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="mt-16">
        <p className={EYEBROW}>Camera-to-control workflow</p>
        <h3 className="mt-3 font-display text-xl text-foreground">4 sequential stages</h3>
        <ol className="relative mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {STAGES.map((stage, i) => (
            <li key={stage.title} className={`${PANEL} relative`}>
              <span className="relative grid size-8 place-items-center rounded-full border border-ice/60 bg-background font-mono text-[0.7rem] text-ice">
                0{i + 1}
              </span>
              <p className={`${EYEBROW} mt-5`}>Stage 0{i + 1}</p>
              <h4 className="mt-2 font-display text-sm leading-snug text-ice">{stage.title}</h4>
              <BulletList items={stage.items} />
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
