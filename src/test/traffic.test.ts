import { describe, expect, it } from "vitest";
import { reviewAttribution, sourceSchema, profileSchema } from "@/lib/traffic.schema";

describe("traffic dashboard owner requirements", () => {
  it("supports camera streams, uploaded recordings, manual records and example sources", () => {
    const base = { name: "Test source", location: "Test junction" };
    expect(
      sourceSchema.parse({ ...base, kind: "camera", stream_url: "https://example.com/stream.m3u8" })
        .kind,
    ).toBe("camera");
    expect(
      sourceSchema.parse({ ...base, kind: "upload", storage_path: "test/clip.mp4" }).kind,
    ).toBe("upload");
    expect(sourceSchema.parse({ ...base, kind: "manual" }).kind).toBe("manual");
    expect(sourceSchema.parse({ ...base, kind: "example" }).kind).toBe("example");
  });
  it("stores both the person's name and job title", () => {
    expect(
      profileSchema.parse({ full_name: "  Test operator  ", job_title: "  Traffic supervisor  " }),
    ).toEqual({ full_name: "Test operator", job_title: "Traffic supervisor" });
    expect(profileSchema.safeParse({ full_name: "Test operator", job_title: "" }).success).toBe(
      false,
    );
  });
  it("attributes a handled incident to the saved name and title", () => {
    expect(
      reviewAttribution(
        { full_name: "Test operator", job_title: "Traffic supervisor" },
        "Resolved",
      ),
    ).toEqual({ handled_by_name: "Test operator", handled_by_title: "Traffic supervisor" });
  });
  it("does not invent a handler when there is no completed profile", () => {
    expect(() => reviewAttribution(null, "In review")).toThrow("Save your name and job title");
    expect(() =>
      reviewAttribution({ full_name: "Test operator", job_title: "Not set" }, "Resolved"),
    ).toThrow();
    expect(reviewAttribution(null, "Open")).toEqual({
      handled_by_name: null,
      handled_by_title: null,
    });
  });
  it("never accepts passwords embedded in saved video addresses", () => {
    expect(
      sourceSchema.safeParse({
        name: "Camera",
        location: "Junction",
        kind: "camera",
        stream_url: "https://user:password@example.com/stream.m3u8",
      }).success,
    ).toBe(false);
  });
});
