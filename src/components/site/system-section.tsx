import { useState } from "react";

import { COPY, BulletList, EYEBROW, PANEL, Section } from "./section";

const HARDWARE = {
  space: {
    tab: "Space-Grade Concept",
    heading: "Space-Grade Conceptual Spec",
    items: [
      {
        name: "Radiation-hardened SoC",
        text: "Radiation-hardened SoC / shielded enclosure to protect against cosmic-ray bit flips.",
      },
      {
        name: "MLI shielding",
        text: "Multi-Layer Insulation (MLI) thermal/radiation shielding for extreme orbital temperature swings.",
      },
      {
        name: "Optical sensor",
        text: "Long-range telephoto or Infrared/Thermal optical sensor for deep space darkness and solar glare rejection.",
      },
    ],
  },
  ground: {
    tab: "Ground Prototype",
    heading: "Ground Prototype Build (Demo Hardware)",
    items: [
      {
        name: "ESP32-CAM",
        text: "ESP32-CAM module (OV2640 sensor + PSRAM) mounted inside a custom 3D-printed SpaceBox-01 enclosure wrapped in reflective thermal-style material simulating MLI.",
      },
      {
        name: "Processing host",
        text: "Local processing host (Laptop / Raspberry Pi) running the tracking pipeline and telemetry dashboard.",
      },
      {
        name: "Servo + Red LED",
        text: "Servo Motor + Red Status LED simulating autonomous orbital avoidance maneuver and critical threat indicator.",
      },
    ],
  },
} as const;

type HardwareKey = keyof typeof HARDWARE;
const HARDWARE_KEYS: HardwareKey[] = ["space", "ground"];

const PACKET_FIELDS = [
  "Timestamp",
  "Track ID",
  "Collision Probability (%)",
  "Estimated TTI (s)",
  "Bounding Box Coords",
  "Single Compressed JPEG Snapshot",
];

export function SystemSection() {
  const [hardware, setHardware] = useState<HardwareKey>("space");

  return (
    <Section
      id="system"
      index="03"
      label="System"
      title="System architecture: one hardware unit, four software stages"
    >
      <div id="hardware" className="mt-12 scroll-mt-10">
        <div className="grid gap-4 sm:flex sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className={EYEBROW}>Hardware Layer</p>
            <h3 className="mt-3 font-display text-xl text-foreground">SpaceBox-01</h3>
          </div>
          <div
            role="tablist"
            aria-label="Hardware specification"
            className="inline-flex w-fit rounded-full border border-foreground/30 p-1"
          >
            {HARDWARE_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={hardware === key}
                onClick={() => setHardware(key)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  hardware === key
                    ? "bg-foreground text-background"
                    : "text-foreground/75 hover:text-foreground"
                }`}
              >
                {HARDWARE[key].tab}
              </button>
            ))}
          </div>
        </div>

        {/* Both specs share one grid cell so switching never changes the height. */}
        <div className="mt-6 grid">
          {HARDWARE_KEYS.map((key) => {
            const spec = HARDWARE[key];
            const shown = hardware === key;
            return (
              <div
                key={key}
                role="tabpanel"
                aria-label={spec.tab}
                aria-hidden={!shown}
                className={`${PANEL} col-start-1 row-start-1 transition-opacity duration-300 ${
                  shown ? "opacity-100" : "invisible opacity-0"
                }`}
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
        <p className={EYEBROW}>Software & AI Pipeline</p>
        <h3 className="mt-3 font-display text-xl text-foreground">4 sequential stages</h3>

        <ol className="relative mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          <div
            aria-hidden
            className="absolute left-6 right-6 top-[2.35rem] hidden h-px bg-foreground/20 xl:block"
          />
          <li className={`${PANEL} relative`}>
            <StageHead n="01" title="Frame Capture & Pre-processing" />
            <BulletList
              items={[
                "Contrast enhancement isolates reflective metallic debris against pitch-black space.",
                "Dynamic resolution sizing (640px / 320px) keeps edge inference smooth and lag-free.",
              ]}
            />
          </li>
          <li className={`${PANEL} relative`}>
            <StageHead n="02" title="Detection & Tracking" />
            <BulletList
              items={[
                "Lightweight YOLO / OpenCV background subtraction + contour tracking.",
                <>
                  Extracts bounding box coordinates <Code>(x, y, w, h)</Code> and assigns a
                  persistent <Code>Track ID</Code>.
                </>,
              ]}
            />
          </li>
          <li className={`${PANEL} relative`}>
            <StageHead n="03" title="Collision & Trajectory Engine" />
            <BulletList
              items={[
                <>
                  <strong className="text-foreground">Area Expansion Rate (ΔArea):</strong> rapidly
                  expanding bounding box = approaching object.
                </>,
                <>
                  <strong className="text-foreground">Velocity Vector & Center Convergence:</strong>{" "}
                  checks if the object moves toward the center Collision Zone.
                </>,
                <>
                  <strong className="text-foreground">Time-to-Impact (TTI):</strong>
                  <span className="mt-2 block rounded-lg border border-ice/30 px-3 py-2 font-mono text-xs text-ice">
                    TTI ≈ Size / (ΔSize / Δt)
                  </span>
                </>,
              ]}
            />
          </li>
          <li className={`${PANEL} relative`}>
            <StageHead n="04" title="Alerting & Bandwidth Protocol" />
            <BulletList
              items={[
                <>
                  Triggered when Collision Probability exceeds <Code>&gt; 75%</Code>.
                </>,
                "Fires local hardware alert (Red LED + Servo avoidance maneuver).",
                "Generates an Alert Packet containing:",
              ]}
            />
            <ul className="mt-4 flex flex-wrap gap-2">
              {PACKET_FIELDS.map((field) => (
                <li
                  key={field}
                  className="rounded-full border border-foreground/20 px-3 py-1 font-mono text-[0.65rem] text-foreground/75"
                >
                  {field}
                </li>
              ))}
            </ul>
          </li>
        </ol>
      </div>
    </Section>
  );
}

function StageHead({ n, title }: { n: string; title: string }) {
  return (
    <>
      <span className="relative grid size-8 place-items-center rounded-full border border-ice/60 bg-background font-mono text-[0.7rem] text-ice">
        {n}
      </span>
      <p className={`${EYEBROW} mt-5`}>Stage {n}</p>
      <h4 className="mt-2 font-display text-sm leading-snug text-ice">{title}</h4>
    </>
  );
}

function Code({ children }: { children: React.ReactNode }) {
  return (
    <code className="rounded border border-foreground/20 px-1.5 py-0.5 font-mono text-[0.75em] text-foreground">
      {children}
    </code>
  );
}
