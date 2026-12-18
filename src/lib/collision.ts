// Risk maths for the orbital monitoring demo (pure, no browser APIs).

export type SystemStatus = "SAFE" | "WARNING" | "CRITICAL";

/** Collision Probability must exceed this (in %) to raise a CRITICAL alert. */
export const CRITICAL_THRESHOLD = 75;
export const WARNING_THRESHOLD = 40;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** TTI ≈ Size / (ΔSize / Δt). Null when the object is not growing in the frame. */
export function estimateTti(size: number, previousSize: number, dtSeconds: number): number | null {
  if (!(dtSeconds > 0)) return null;
  const growthPerSecond = (size - previousSize) / dtSeconds;
  if (growthPerSecond <= 0) return null;
  return size / growthPerSecond;
}

/**
 * Collision probability in percent from how soon impact is (TTI) and how close the
 * object's centre is to the Collision Zone (0 = dead centre, in frame fractions).
 */
export function collisionProbability(ttiSeconds: number | null, centerOffset: number): number {
  const urgency = ttiSeconds === null ? 0 : clamp01((10 - ttiSeconds) / 8);
  const convergence = clamp01(1 - centerOffset / 0.45);
  return Math.round(Math.min(99, Math.max(2, 100 * urgency * convergence)));
}

export function statusFor(probability: number): SystemStatus {
  if (probability > CRITICAL_THRESHOLD) return "CRITICAL";
  if (probability >= WARNING_THRESHOLD) return "WARNING";
  return "SAFE";
}
