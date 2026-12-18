import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  incidentSchema,
  listSchema,
  observationSchema,
  profileSchema,
  reviewAttribution,
  reviewSchema,
  sourceSchema,
  INCIDENT_STATUSES,
} from "./traffic.schema";

export const getTrafficSummary = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.rpc("traffic_summary");
    if (error) throw new Error("Your traffic totals could not be loaded.");
    return z
      .object({
        sources: z.number(),
        vehicles: z.number(),
        average_speed: z.number(),
        open_incidents: z.number(),
        observations: z.number(),
      })
      .parse(data);
  });
export const getTrafficProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("profiles")
      .select("full_name,job_title")
      .eq("id", context.userId)
      .maybeSingle();
    if (error) throw new Error("Your profile could not be loaded.");
    return data;
  });
export const saveTrafficProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => profileSchema.parse(v))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("profiles")
      .upsert({ id: context.userId, ...data });
    if (error) throw new Error("Your profile was not saved. Please try again.");
    return { ok: true };
  });
export const listTrafficSources = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => listSchema.parse(v))
  .handler(async ({ data, context }) => {
    const offset = (data.page - 1) * 12;
    const {
      data: rows,
      count,
      error,
    } = await context.supabase
      .from("traffic_sources")
      .select("*", { count: "exact" })
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false })
      .order("id")
      .range(offset, offset + 11);
    if (error) throw new Error("Your traffic sources could not be loaded.");
    return { rows: rows ?? [], count: count ?? 0 };
  });
export const saveTrafficSource = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => sourceSchema.parse(v))
  .handler(async ({ data, context }) => {
    if (data.kind === "upload") {
      if (!data.storage_path.startsWith(`${context.userId}/`) || data.storage_path.includes(".."))
        throw new Error("This recording does not belong to your account.");
      const fileName = data.storage_path.slice(context.userId.length + 1);
      const { data: files, error: fileError } = await context.supabase.storage
        .from("traffic-recordings")
        .list(context.userId, { search: fileName, limit: 1 });
      if (fileError || !files?.some((file) => file.name === fileName))
        throw new Error("The uploaded recording was not found.");
    }
    const { data: row, error } = await context.supabase
      .from("traffic_sources")
      .insert({
        user_id: context.userId,
        name: data.name,
        location: data.location,
        kind: data.kind,
        stream_url: data.kind === "camera" ? data.stream_url : null,
        storage_path: data.kind === "upload" ? data.storage_path : null,
      })
      .select("id")
      .single();
    if (error) throw new Error("This source was not saved. Please try again.");
    return row;
  });
export const getSourcePlayback = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => z.object({ id: z.uuid() }).parse(v))
  .handler(async ({ data, context }) => {
    const { data: source, error } = await context.supabase
      .from("traffic_sources")
      .select("kind,stream_url,storage_path")
      .eq("id", data.id)
      .eq("user_id", context.userId)
      .single();
    if (error || !source) throw new Error("This source is not available to your account.");
    if (source.kind === "upload" && source.storage_path) {
      const { data: signed, error: signError } = await context.supabase.storage
        .from("traffic-recordings")
        .createSignedUrl(source.storage_path, 3600);
      if (signError) throw new Error("The recording could not be opened.");
      return { url: signed.signedUrl };
    }
    return { url: source.stream_url ?? "" };
  });
export const saveTrafficObservation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => observationSchema.parse(v))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("traffic_observations")
      .insert({ ...data, user_id: context.userId });
    if (error)
      throw new Error("The observation was not saved. Select one of your non-example sources.");
    return { ok: true };
  });
export const saveTrafficIncident = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => incidentSchema.parse(v))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("traffic_incidents")
      .insert({ ...data, user_id: context.userId });
    if (error)
      throw new Error("The incident was not saved. Select one of your non-example sources.");
    return { ok: true };
  });
export const listTrafficIncidents = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => listSchema.parse(v))
  .handler(async ({ data, context }) => {
    const offset = (data.page - 1) * 20;
    let query = context.supabase
      .from("traffic_incidents")
      .select("*,traffic_sources(name,location)", { count: "exact" })
      .eq("user_id", context.userId);
    if (INCIDENT_STATUSES.some((s) => s === data.status)) query = query.eq("status", data.status);
    const {
      data: rows,
      count,
      error,
    } = await query
      .order("occurred_at", { ascending: false })
      .order("id")
      .range(offset, offset + 19);
    if (error) throw new Error("Your incidents could not be loaded.");
    return { rows: rows ?? [], count: count ?? 0 };
  });
export const listTrafficObservations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => listSchema.parse(v))
  .handler(async ({ data, context }) => {
    const offset = (data.page - 1) * 20;
    const {
      data: rows,
      count,
      error,
    } = await context.supabase
      .from("traffic_observations")
      .select("*,traffic_sources(name,location)", { count: "exact" })
      .eq("user_id", context.userId)
      .order("observed_at", { ascending: false })
      .order("id")
      .range(offset, offset + 19);
    if (error) throw new Error("Your observations could not be loaded.");
    return { rows: rows ?? [], count: count ?? 0 };
  });
export const reviewTrafficIncident = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => reviewSchema.parse(v))
  .handler(async ({ data, context }) => {
    const { data: profile, error: profileError } = await context.supabase
      .from("profiles")
      .select("full_name,job_title")
      .eq("id", context.userId)
      .maybeSingle();
    if (profileError) throw new Error("Your profile could not be loaded.");
    const attribution = reviewAttribution(profile, data.status);
    const { data: row, error } = await context.supabase
      .from("traffic_incidents")
      .update({
        status: data.status,
        ...attribution,
        reviewed_at: data.status === "Open" ? null : new Date().toISOString(),
      })
      .eq("id", data.id)
      .eq("user_id", context.userId)
      .select("id")
      .single();
    if (error || !row) throw new Error("This incident could not be updated.");
    return { ok: true };
  });
