import { z } from "zod";

export const SOURCE_KINDS = ["camera", "upload", "manual", "example"] as const;
export const INCIDENT_KINDS = [
  "Red-light crossing",
  "Wrong-way driving",
  "Speeding",
  "Prohibited stop",
  "Congestion",
  "Accident",
  "Other",
] as const;
export const INCIDENT_STATUSES = ["Open", "In review", "Resolved", "Dismissed"] as const;
export const profileSchema = z.object({
  full_name: z.string().trim().min(1).max(100),
  job_title: z.string().trim().min(1).max(100),
});
export const sourceSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    location: z.string().trim().min(1).max(200),
    kind: z.enum(SOURCE_KINDS),
    stream_url: z.string().max(2000).default(""),
    storage_path: z.string().max(300).default(""),
  })
  .superRefine((data, ctx) => {
    if (data.kind === "camera") {
      try {
        const u = new URL(data.stream_url);
        if (u.protocol !== "https:" || u.username || u.password) throw new Error();
      } catch {
        ctx.addIssue({
          code: "custom",
          path: ["stream_url"],
          message: "Use an HTTPS video address without a username or password.",
        });
      }
    }
    if (data.kind === "upload" && !data.storage_path)
      ctx.addIssue({
        code: "custom",
        path: ["storage_path"],
        message: "Upload a recording first.",
      });
  });
export const observationSchema = z.object({
  source_id: z.uuid(),
  vehicle_count: z.number().int().min(0).max(1000000),
  average_speed: z.number().min(0).max(400),
  lane: z.string().trim().min(1).max(100),
  observed_at: z.iso.datetime(),
});
export const incidentSchema = z.object({
  source_id: z.uuid(),
  kind: z.enum(INCIDENT_KINDS),
  description: z.string().trim().min(1).max(2000),
  plate: z.string().trim().max(40).default(""),
  occurred_at: z.iso.datetime(),
});
export const listSchema = z.object({
  page: z.number().int().min(1).max(100000).default(1),
  status: z.string().default(""),
});
export const reviewSchema = z.object({ id: z.uuid(), status: z.enum(INCIDENT_STATUSES) });
export function reviewAttribution(
  profile: z.infer<typeof profileSchema> | null,
  status: (typeof INCIDENT_STATUSES)[number],
) {
  if (status === "Open") return { handled_by_name: null, handled_by_title: null };
  if (!profile || profile.full_name === "Not set" || profile.job_title === "Not set")
    throw new Error("Save your name and job title in My profile before reviewing an incident.");
  return { handled_by_name: profile.full_name, handled_by_title: profile.job_title };
}
