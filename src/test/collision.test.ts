import { describe, expect, it } from "vitest";

import { collisionProbability, estimateTti, statusFor } from "@/lib/collision";

describe("collision risk rules", () => {
  it("estimates TTI as Size / (ΔSize / Δt)", () => {
    // 40px wide, grew 10px in 0.5s -> 20px/s -> 2s to impact
    expect(estimateTti(40, 30, 0.5)).toBe(2);
  });

  it("gives no TTI for an object that is not expanding", () => {
    expect(estimateTti(40, 40, 0.5)).toBeNull();
    expect(estimateTti(30, 40, 0.5)).toBeNull();
  });

  it("goes CRITICAL only when probability exceeds 75%", () => {
    expect(statusFor(75)).toBe("WARNING");
    expect(statusFor(76)).toBe("CRITICAL");
    expect(statusFor(10)).toBe("SAFE");
  });

  it("keeps a lateral, non-expanding pass SAFE and a centred fast approach CRITICAL", () => {
    expect(statusFor(collisionProbability(null, 0.25))).toBe("SAFE");
    expect(statusFor(collisionProbability(1.5, 0.02))).toBe("CRITICAL");
  });
});
