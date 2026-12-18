import { useEffect, useRef, useState } from "react";

import {
  CRITICAL_THRESHOLD,
  collisionProbability,
  estimateTti,
  statusFor,
  type SystemStatus,
} from "@/lib/collision";

import { EYEBROW, GLASS, PILL, Section } from "./section";

type Mode = "idle" | "safe" | "collision";

interface Run {
  mode: Mode;
  id: number;
  trackId: string;
}

interface Telemetry {
  status: SystemStatus;
  probability: number;
  tti: number | null;
  tracked: number;
  fps: number;
  latency: number;
  servoActive: boolean;
  note: string;
}

interface AlertPacket {
  timestamp: string;
  track_id: string;
  collision_probability_pct: number;
  estimated_tti_s: number;
  bounding_box: { x: number; y: number; w: number; h: number };
  snapshot: string;
}

interface AlertEntry {
  key: string;
  packetKb: number;
  packet: AlertPacket;
}

const IDLE: Telemetry = {
  status: "SAFE",
  probability: 0,
  tti: null,
  tracked: 0,
  fps: 30,
  latency: 128,
  servoActive: false,
  note: "Standing by. Choose a scenario.",
};

const APPROACH_SECONDS = 8;
const SAFE_PASS_SECONDS = 7;
const BANDWIDTH_SAVED = "96.4%";
const SHAPE = [1, 0.72, 0.95, 0.6, 0.88, 0.7, 0.92];

const STATUS_TEXT: Record<SystemStatus, string> = {
  SAFE: "text-safe border-safe/50",
  WARNING: "text-warn border-warn/60",
  CRITICAL: "text-critical border-critical animate-pulse",
};

export function DemoSection() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const collisionCount = useRef(0);
  const [run, setRun] = useState<Run>({ mode: "idle", id: 0, trackId: "" });
  const [telemetry, setTelemetry] = useState<Telemetry>(IDLE);
  const [alerts, setAlerts] = useState<AlertEntry[]>([]);
  const [openJson, setOpenJson] = useState<string | null>(null);

  const start = (mode: Mode) => {
    let trackId = "";
    if (mode === "safe") trackId = "OBJ-042";
    if (mode === "collision") {
      collisionCount.current += 1;
      trackId = `OBJ-${String(42 + collisionCount.current).padStart(3, "0")}`;
    }
    setRun((current) => ({ mode, id: current.id + 1, trackId }));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const css = getComputedStyle(canvas);
    const token = (name: string) => css.getPropertyValue(name).trim();
    const C = {
      bg: token("--feed"),
      fg: token("--foreground"),
      ice: token("--ice"),
      dim: token("--muted-foreground"),
      safe: token("--safe"),
      warn: token("--warn"),
      critical: token("--critical"),
    };
    const statusColor = (status: SystemStatus) =>
      status === "CRITICAL" ? C.critical : status === "WARNING" ? C.warn : C.safe;

    const stars = Array.from({ length: 150 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.1 + 0.3,
      phase: Math.random() * Math.PI * 2,
    }));

    const startedAt = performance.now();
    let raf = 0;
    let lastUi = 0;
    let previousSize: number | null = null;
    let previousT = 0;
    let criticalAt: number | null = null;
    let evade: { x: number; y: number; size: number; t: number; tti: number } | null = null;
    let finished = false;

    const frame = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const t = (now - startedAt) / 1000;
      const cx = w / 2;
      const cy = h / 2;

      // backdrop + starfield
      ctx.globalAlpha = 1;
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = C.fg;
      for (const star of stars) {
        ctx.globalAlpha = 0.35 + 0.35 * Math.sin(now / 900 + star.phase);
        ctx.beginPath();
        ctx.arc(star.x * w, star.y * h, star.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // object state for this frame
      let object: { x: number; y: number; size: number; dx: number; dy: number } | null = null;
      let tti: number | null = null;
      let probability = 0;
      let note = IDLE.note;

      if (run.mode === "safe") {
        if (t < SAFE_PASS_SECONDS) {
          const p = t / SAFE_PASS_SECONDS;
          const size = h * 0.05;
          object = {
            x: w * (-0.06 + 1.12 * p),
            y: h * (0.26 + 0.03 * Math.sin(p * Math.PI)),
            size,
            dx: 1,
            dy: 0,
          };
          tti = previousSize === null ? null : estimateTti(size, previousSize, t - previousT);
          note = "Lateral pass. Minimal ΔArea, off-center trajectory.";
        } else {
          finished = true;
          note = "Safe pass complete. No action required.";
        }
      } else if (run.mode === "collision") {
        if (evade === null && t < APPROACH_SECONDS) {
          const remaining = 1 - t / APPROACH_SECONDS;
          const size = (h * 0.022) / remaining;
          object = {
            x: cx - w * 0.3 * remaining,
            y: cy - h * 0.2 * remaining,
            size,
            dx: 0.3 * w,
            dy: 0.2 * h,
          };
          tti = previousSize === null ? null : estimateTti(size, previousSize, t - previousT);
          note = "Bounding box expanding and converging on the Collision Zone.";
        } else if (evade !== null) {
          const e = (t - evade.t) / 1.4;
          if (e < 1) {
            object = {
              x: evade.x + w * 0.8 * e * e,
              y: evade.y + h * 0.55 * e * e,
              size: evade.size,
              dx: 0.8 * w,
              dy: 0.55 * h,
            };
            note = "Avoidance maneuver in progress.";
          } else {
            finished = true;
            note = "Avoidance maneuver complete. Alert packet logged.";
          }
        }
      }

      if (object) {
        const offset = Math.hypot(object.x / w - 0.5, object.y / h - 0.5);
        probability = collisionProbability(evade ? evade.tti : tti, offset);
        previousSize = object.size;
        previousT = t;
      }
      const status = statusFor(probability);

      if (run.mode === "collision" && object && evade === null) {
        if (status === "CRITICAL" && criticalAt === null) {
          criticalAt = t;
          const scale = 640 / w;
          const half = object.size * 0.75 + 6;
          const packet: AlertPacket = {
            timestamp: new Date().toISOString(),
            track_id: run.trackId,
            collision_probability_pct: probability,
            estimated_tti_s: Number((tti ?? 0).toFixed(2)),
            bounding_box: {
              x: Math.round((object.x - half) * scale),
              y: Math.round((object.y - half) * scale),
              w: Math.round(half * 2 * scale),
              h: Math.round(half * 2 * scale),
            },
            snapshot: `snap_${run.trackId.toLowerCase()}.jpg (compressed JPEG)`,
          };
          const entry: AlertEntry = {
            key: `${run.id}-${run.trackId}`,
            packetKb: Number((12 + Math.random() * 4).toFixed(1)),
            packet,
          };
          setAlerts((current) =>
            current.some((item) => item.key === entry.key)
              ? current
              : [entry, ...current].slice(0, 20),
          );
        }
        if (criticalAt !== null && t >= criticalAt + 1.3) {
          evade = { x: object.x, y: object.y, size: object.size, t, tti: tti ?? 1 };
        }
      }
      const servoActive = criticalAt !== null && !finished;

      // collision zone
      const zoneColor = status === "SAFE" ? C.fg : statusColor(status);
      const zoneRadius = h * 0.17;
      ctx.globalAlpha = status === "SAFE" ? 0.35 : 0.9;
      ctx.strokeStyle = zoneColor;
      ctx.lineWidth = 1;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(cx, cy, zoneRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(cx - zoneRadius - 14, cy);
      ctx.lineTo(cx + zoneRadius + 14, cy);
      ctx.moveTo(cx, cy - zoneRadius - 14);
      ctx.lineTo(cx, cy + zoneRadius + 14);
      ctx.stroke();
      ctx.fillStyle = zoneColor;
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText("COLLISION ZONE", cx, cy + zoneRadius + 28);

      if (object) {
        const color = statusColor(status);
        const length = Math.hypot(object.dx, object.dy) || 1;
        const ux = object.dx / length;
        const uy = object.dy / length;
        const half = object.size * 0.75 + 6;

        // debris
        ctx.save();
        ctx.translate(object.x, object.y);
        ctx.rotate(t * 0.8);
        const gradient = ctx.createLinearGradient(
          -object.size,
          -object.size,
          object.size,
          object.size,
        );
        gradient.addColorStop(0, C.fg);
        gradient.addColorStop(0.5, C.ice);
        gradient.addColorStop(1, C.dim);
        ctx.globalAlpha = 1;
        ctx.fillStyle = gradient;
        ctx.beginPath();
        SHAPE.forEach((radius, i) => {
          const angle = (i / SHAPE.length) * Math.PI * 2;
          const px = Math.cos(angle) * radius * object.size * 0.6;
          const py = Math.sin(angle) * radius * object.size * 0.6;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // bounding box + label
        ctx.globalAlpha = 1;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(object.x - half, object.y - half, half * 2, half * 2);
        ctx.fillStyle = color;
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.textAlign = "left";
        const labelX = Math.min(Math.max(object.x - half, 6), w - 150);
        const labelY = object.y - half - 8 < 30 ? object.y + half + 16 : object.y - half - 8;
        ctx.fillText(`${run.trackId}  P ${probability}%`, labelX, labelY);

        // trajectory arrow
        const fromX = object.x + ux * (half + 4);
        const fromY = object.y + uy * (half + 4);
        const toX = fromX + ux * 38;
        const toY = fromY + uy * 38;
        const angle = Math.atan2(uy, ux);
        ctx.beginPath();
        ctx.moveTo(fromX, fromY);
        ctx.lineTo(toX, toY);
        ctx.lineTo(toX - 8 * Math.cos(angle - 0.45), toY - 8 * Math.sin(angle - 0.45));
        ctx.moveTo(toX, toY);
        ctx.lineTo(toX - 8 * Math.cos(angle + 0.45), toY - 8 * Math.sin(angle + 0.45));
        ctx.stroke();
      }

      // HUD
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = C.fg;
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.textAlign = "left";
      ctx.fillText("SPACEBOX-01 · CAM-01 · 640PX", 12, 20);
      if (w > 460) {
        ctx.textAlign = "right";
        ctx.fillText("OFFLINE · EDGE AI", w - 12, 20);
      }

      if (status === "CRITICAL") {
        ctx.globalAlpha = 0.35 + 0.3 * Math.sin(now / 110);
        ctx.strokeStyle = C.critical;
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, w - 6, h - 6);
        ctx.globalAlpha = 1;
        ctx.fillStyle = C.critical;
        ctx.font = '600 12px "JetBrains Mono", monospace';
        ctx.textAlign = "center";
        ctx.fillText("COLLISION COURSE DETECTED", cx, h - 16);
      }
      ctx.globalAlpha = 1;

      if (now - lastUi > 160) {
        lastUi = now;
        setTelemetry({
          status,
          probability,
          tti: evade ? null : tti,
          tracked: object ? 1 : 0,
          fps: Number((28 + Math.random() * 4).toFixed(1)),
          latency: Math.round(110 + Math.random() * 35),
          servoActive,
          note,
        });
      }
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [run]);

  const kpis = [
    { label: "System Status", value: telemetry.status, tone: STATUS_TEXT[telemetry.status] },
    { label: "Processing Speed", value: `${telemetry.fps.toFixed(1)} FPS` },
    { label: "End-to-End Latency", value: `${telemetry.latency} ms` },
    { label: "Bandwidth Saved", value: BANDWIDTH_SAVED },
    { label: "Active Tracked Objects", value: String(telemetry.tracked) },
  ];

  return (
    <Section
      id="demo"
      index="04"
      label="Live Demo"
      title="Orbital monitoring dashboard and live simulation"
      intro="A simulated SpaceBox-01 feed. Run a lateral safe pass or a direct collision course and watch the telemetry, hardware indicators and alerts log react."
    >
      <div className="mt-10 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => start("safe")}
          aria-pressed={run.mode === "safe"}
          className={`${PILL} ${run.mode === "safe" ? "border-safe text-safe" : ""}`}
        >
          Simulate Safe Pass
        </button>
        <button
          type="button"
          onClick={() => start("collision")}
          aria-pressed={run.mode === "collision"}
          className={`${PILL} ${run.mode === "collision" ? "border-critical text-critical" : ""}`}
        >
          Simulate Collision Course
        </button>
        <button
          type="button"
          onClick={() => start("idle")}
          className={`${PILL} border-foreground/25`}
        >
          Reset
        </button>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className={`${GLASS} p-3`}>
          <div className="flex items-center justify-between px-2 pb-3 pt-1">
            <p className={EYEBROW}>Live Detection Feed</p>
            <p className={`${EYEBROW} text-foreground/45`}>Simulation</p>
          </div>
          <canvas
            ref={canvasRef}
            role="img"
            aria-label="Simulated camera feed showing tracked debris, its bounding box and the central Collision Zone"
            className="block aspect-[16/10] w-full rounded-xl border border-foreground/10"
          />
          <p className="px-2 pt-3 font-mono text-xs text-foreground/65" aria-live="polite">
            {telemetry.note}
          </p>
        </div>

        <div className="grid content-start gap-5">
          <div className={GLASS}>
            <p className={EYEBROW}>System Status</p>
            <p
              data-testid="system-status"
              className={`mt-4 inline-block rounded-full border px-5 py-2 font-display text-lg ${STATUS_TEXT[telemetry.status]}`}
            >
              {telemetry.status}
            </p>
            <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-foreground/15 pt-5">
              <div>
                <dt className={EYEBROW}>Collision Probability</dt>
                <dd data-testid="probability" className="mt-2 font-mono text-2xl">
                  {telemetry.probability}%
                </dd>
              </div>
              <div>
                <dt className={EYEBROW}>Estimated TTI</dt>
                <dd data-testid="tti" className="mt-2 font-mono text-2xl">
                  {telemetry.tti === null ? "—" : `${telemetry.tti.toFixed(1)} s`}
                </dd>
              </div>
            </dl>
            <p className="mt-4 font-mono text-[0.7rem] text-foreground/50">
              Alert threshold: &gt; {CRITICAL_THRESHOLD}%
            </p>
          </div>

          <div className={GLASS}>
            <p className={EYEBROW}>Hardware Indicators</p>
            <ul className="mt-4 space-y-3 font-mono text-xs">
              <li className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
                <span
                  aria-hidden
                  className={`size-3 rounded-full border ${
                    telemetry.servoActive
                      ? "animate-pulse border-critical bg-critical"
                      : "border-foreground/40"
                  }`}
                />
                <span
                  data-testid="servo"
                  className={telemetry.servoActive ? "text-critical" : "text-foreground/75"}
                >
                  {telemetry.servoActive ? "SERVO MANEUVER ACTIVE" : "SERVO STANDBY"}
                </span>
              </li>
              <li className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
                <span
                  aria-hidden
                  className={`size-3 rounded-full border ${
                    telemetry.servoActive
                      ? "animate-pulse border-critical bg-critical"
                      : "border-foreground/40"
                  }`}
                />
                <span
                  data-testid="led"
                  className={telemetry.servoActive ? "text-critical" : "text-foreground/75"}
                >
                  {telemetry.servoActive ? "RED ALERT LED ON" : "RED ALERT LED OFF"}
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-5">
        {kpis.map((kpi) => (
          <div key={kpi.label} className={`${GLASS} min-w-0 p-5`}>
            <dt className={EYEBROW}>{kpi.label}</dt>
            <dd
              className={`mt-3 truncate font-mono text-xl ${kpi.tone ? kpi.tone.replace(/border-\S+/g, "") : ""}`}
            >
              {kpi.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className={`${GLASS} mt-5`}>
        <div className="grid gap-2 sm:flex sm:items-baseline sm:justify-between">
          <h3 className="font-display text-base text-ice">Alerts Log</h3>
          <p className={EYEBROW}>Alert packets transmitted to Earth</p>
        </div>

        {alerts.length === 0 ? (
          <p className="mt-6 border-t border-foreground/15 pt-6 font-mono text-xs text-foreground/60">
            No alert packets yet. Run “Simulate Collision Course” to trigger one.
          </p>
        ) : (
          <ul
            aria-label="Alert packets"
            className="mt-6 divide-y divide-foreground/15 border-t border-foreground/15"
          >
            {alerts.map((alert) => {
              const open = openJson === alert.key;
              return (
                <li key={alert.key} className="py-4">
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-3 font-mono text-xs md:grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))_auto] md:items-center">
                    <LogCell label="Timestamp" value={alert.packet.timestamp} wide />
                    <LogCell label="Track ID" value={alert.packet.track_id} />
                    <LogCell
                      label="Collision Probability"
                      value={`${alert.packet.collision_probability_pct}%`}
                    />
                    <LogCell
                      label="Estimated TTI"
                      value={`${alert.packet.estimated_tti_s.toFixed(2)} s`}
                    />
                    <LogCell label="Packet Size" value={`${alert.packetKb.toFixed(1)} KB`} />
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setOpenJson(open ? null : alert.key)}
                      className="col-span-2 w-fit rounded-full border border-foreground/40 px-4 py-1.5 text-[0.7rem] font-semibold transition-colors hover:bg-foreground/10 md:col-span-1"
                    >
                      {open ? "Hide JSON" : "View JSON"}
                    </button>
                  </dl>
                  {open ? (
                    <pre className="mt-4 max-h-[60vh] overflow-auto rounded-xl border border-foreground/15 p-4 font-mono text-xs leading-relaxed text-ice">
                      {JSON.stringify(alert.packet, null, 2)}
                    </pre>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Section>
  );
}

function LogCell({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={`min-w-0 ${wide ? "col-span-2 md:col-span-1" : ""}`}>
      <dt className="text-[0.6rem] uppercase tracking-[0.15em] text-foreground/45">{label}</dt>
      <dd className="mt-1 truncate text-foreground">{value}</dd>
    </div>
  );
}
