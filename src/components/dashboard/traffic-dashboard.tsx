import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  Activity,
  ArrowUpRight,
  Camera,
  ChevronRight,
  FileVideo,
  LayoutDashboard,
  LogOut,
  Plus,
  RefreshCw,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import city from "@/assets/traffic-city.jpg.asset.json";
import tracking from "@/assets/traffic-tracking.png.asset.json";
import density from "@/assets/traffic-density.jpg.asset.json";
import { supabase } from "@/integrations/supabase/client";
import {
  getSourcePlayback,
  getTrafficProfile,
  getTrafficSummary,
  listTrafficIncidents,
  listTrafficObservations,
  listTrafficSources,
  reviewTrafficIncident,
  saveTrafficIncident,
  saveTrafficObservation,
  saveTrafficProfile,
  saveTrafficSource,
} from "@/lib/traffic.functions";
import {
  INCIDENT_KINDS,
  INCIDENT_STATUSES,
  sourceSchema,
  type SOURCE_KINDS,
} from "@/lib/traffic.schema";
import { useTrafficAuth } from "./auth-context";
import { DashboardSignIn } from "./sign-in";
import { StreamPlayer } from "./stream-player";

type Search = {
  tab?: string | undefined;
  page?: number | undefined;
  status?: string | undefined;
  sourcePage?: number | undefined;
};
const TABS = [
  { id: "overview", name: "Overview", icon: LayoutDashboard },
  { id: "sources", name: "Traffic sources", icon: Camera },
  { id: "observations", name: "Observations", icon: Activity },
  { id: "incidents", name: "Incident review", icon: ShieldCheck },
  { id: "profile", name: "My profile", icon: UserRound },
];
const KIND_NAMES = {
  camera: "Camera stream",
  upload: "Uploaded recording",
  manual: "Manual entry",
  example: "Example imagery",
};
const PANEL =
  "rounded-xl border border-foreground/15 bg-background/70 min-w-0 p-4 backdrop-blur-md sm:p-6";
const INPUT =
  "mt-2 block w-full min-w-0 rounded-lg border border-foreground/25 bg-background px-3 py-2.5 text-sm text-foreground outline-hidden focus:border-ice";
const BUTTON =
  "inline-flex items-center justify-center gap-2 rounded-full border border-foreground/30 min-h-11 px-4 py-2.5 text-xs font-semibold transition-colors hover:bg-foreground/10 disabled:opacity-40";
const EYEBROW = "text-xs font-semibold uppercase tracking-[0.18em] text-ice/70";
function value(form: FormData, name: string) {
  return String(form.get(name) ?? "");
}
function date(value: string) {
  return new Date(value).toLocaleString();
}
function ErrorNote({ error }: { error: Error | null }) {
  return error ? (
    <p role="alert" className="mt-3 text-sm text-destructive">
      {error.message}
    </p>
  ) : null;
}
function Empty({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="py-12 text-center">
      <p className="font-display text-base text-ice">{title}</p>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-foreground/60">{children}</p>
    </div>
  );
}
function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-xs font-medium text-foreground/75">
      {label}
      {children}
    </label>
  );
}
function Pagination({
  page,
  total,
  size,
  onPage,
}: {
  page: number;
  total: number;
  size: number;
  onPage: (page: number) => void;
}) {
  return (
    <div className="mt-5 grid gap-3 text-xs sm:flex sm:items-center sm:justify-between text-foreground/60">
      <span>
        {total} records · Page {page} of {Math.max(1, Math.ceil(total / size))}
      </span>
      <div className="flex flex-wrap gap-2">
        <button className={BUTTON} disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Previous page
        </button>
        <button className={BUTTON} disabled={page * size >= total} onClick={() => onPage(page + 1)}>
          Next page
        </button>
      </div>
    </div>
  );
}

export function TrafficDashboard({
  search,
  onSearch,
}: {
  search: Search;
  onSearch: (change: Partial<Search>) => void;
}) {
  const { user, loading } = useTrafficAuth();
  const queryClient = useQueryClient();
  const tab = TABS.some((t) => t.id === search.tab) ? (search.tab ?? "overview") : "overview";
  const page = Math.max(1, Math.min(100000, Math.floor(search.page ?? 1) || 1));
  const sourcePage = Math.max(1, Math.min(100000, Math.floor(search.sourcePage ?? 1) || 1));
  const status = INCIDENT_STATUSES.some((s) => s === search.status) ? (search.status ?? "") : "";
  const [form, setForm] = useState<"source" | "observation" | "incident" | null>(null);
  const [sourceKind, setSourceKind] = useState<(typeof SOURCE_KINDS)[number]>("camera");
  const [selected, setSelected] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const summaryFn = useServerFn(getTrafficSummary),
    profileFn = useServerFn(getTrafficProfile),
    sourcesFn = useServerFn(listTrafficSources),
    incidentsFn = useServerFn(listTrafficIncidents),
    observationsFn = useServerFn(listTrafficObservations),
    playbackFn = useServerFn(getSourcePlayback);
  const saveSourceFn = useServerFn(saveTrafficSource),
    saveProfileFn = useServerFn(saveTrafficProfile),
    saveObservationFn = useServerFn(saveTrafficObservation),
    saveIncidentFn = useServerFn(saveTrafficIncident),
    reviewFn = useServerFn(reviewTrafficIncident);
  const summary = useQuery({
    queryKey: ["traffic", user?.id, "summary"],
    queryFn: () => summaryFn(),
    enabled: !!user,
  });
  const profile = useQuery({
    queryKey: ["traffic", user?.id, "profile"],
    queryFn: () => profileFn(),
    enabled: !!user,
  });
  const sources = useQuery({
    queryKey: ["traffic", user?.id, "sources", sourcePage],
    queryFn: () => sourcesFn({ data: { page: sourcePage } }),
    enabled: !!user,
  });
  const incidents = useQuery({
    queryKey: ["traffic", user?.id, "incidents", page, status],
    queryFn: () => incidentsFn({ data: { page, status } }),
    enabled: !!user && (tab === "incidents" || tab === "overview"),
  });
  const observations = useQuery({
    queryKey: ["traffic", user?.id, "observations", page],
    queryFn: () => observationsFn({ data: { page } }),
    enabled: !!user && tab === "observations",
  });
  const playback = useQuery({
    queryKey: ["traffic", user?.id, "playback", selected],
    queryFn: () => playbackFn({ data: { id: selected ?? "" } }),
    enabled: !!user && !!selected,
    staleTime: 1000 * 60 * 30,
  });
  function saved(message: string) {
    void queryClient.invalidateQueries({ queryKey: ["traffic", user?.id] });
    setNotice(message);
    setForm(null);
  }
  const saveProfile = useMutation({
    mutationFn: saveProfileFn,
    onSuccess: () => saved("Your name and job title are saved."),
  });
  const saveObservation = useMutation({
    mutationFn: saveObservationFn,
    onSuccess: () => saved("Observation saved. Your totals have been updated."),
  });
  const saveIncident = useMutation({
    mutationFn: saveIncidentFn,
    onSuccess: () => saved("Incident saved for review."),
  });
  const review = useMutation({
    mutationFn: reviewFn,
    onSuccess: () => saved("Incident status and handler details saved."),
  });
  const addSource = useMutation({
    mutationFn: async (formData: FormData) => {
      if (!user) throw new Error("Sign in before saving a source.");
      let storagePath = "";
      if (sourceKind === "upload") {
        const file = formData.get("recording");
        if (!(file instanceof File) || !file.size) throw new Error("Choose a video recording.");
        if (file.size > 50 * 1024 * 1024) throw new Error("Choose a recording smaller than 50 MB.");
        if (!["video/mp4", "video/webm", "video/quicktime"].includes(file.type))
          throw new Error("Choose an MP4, WebM or MOV recording.");
        const ext =
          file.type === "video/webm" ? "webm" : file.type === "video/quicktime" ? "mov" : "mp4";
        storagePath = `${user.id}/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage
          .from("traffic-recordings")
          .upload(storagePath, file, { contentType: file.type });
        if (error) throw new Error("The recording could not be uploaded. Please try again.");
      }
      try {
        return await saveSourceFn({
          data: sourceSchema.parse({
            name: value(formData, "name"),
            location: value(formData, "location"),
            kind: sourceKind,
            stream_url: value(formData, "stream_url"),
            storage_path: storagePath,
          }),
        });
      } catch (error) {
        if (storagePath) await supabase.storage.from("traffic-recordings").remove([storagePath]);
        throw error;
      }
    },
    onSuccess: () => {
      onSearch({ sourcePage: 1 });
      saved("Traffic source saved.");
    },
  });
  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    setSelected(null);
    setForm(null);
    setNotice("");
    onSearch({ tab: "overview", page: 1, status: "" });
  }
  function submit(event: FormEvent<HTMLFormElement>, action: (data: FormData) => void) {
    event.preventDefault();
    setNotice("");
    action(new FormData(event.currentTarget));
  }
  const realSources = sources.data?.rows.filter((s) => s.kind !== "example") ?? [];
  const activeSource = sources.data?.rows.find((s) => s.id === selected);
  const sourceSelect = (
    <select name="source_id" required className={INPUT} defaultValue="">
      <option value="" disabled>
        Select a saved source
      </option>
      {realSources.map((s) => (
        <option key={s.id} value={s.id}>
          {s.name}
        </option>
      ))}
    </select>
  );
  return (
    <main className="relative min-h-screen bg-background text-foreground">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[540px] overflow-hidden"
      >
        <img
          src={city.url}
          alt=""
          width={736}
          height={736}
          className="h-full w-full object-cover opacity-15"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-linear-to-b from-background/30 to-background" />
      </div>
      <header className="relative grid items-center gap-4 sm:flex sm:justify-between border-b border-foreground/15 px-[4.7vw] py-6">
        <Link to="/" className="font-display text-lg tracking-wide">
          VisionTrack
          <span className="ml-3 hidden font-sans text-xs uppercase tracking-[0.2em] text-foreground/50 sm:inline">
            Traffic control
          </span>
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
          <Link to="/" className="text-xs text-foreground/60">
            Back to site <ArrowUpRight className="inline size-3" />
          </Link>
          {user && (
            <button className={BUTTON} onClick={() => void signOut()}>
              <LogOut className="size-3.5" />
              Sign out
            </button>
          )}
        </div>
      </header>
      <div className="relative mx-auto max-w-[1600px] px-[4.7vw] py-9">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className={EYEBROW}>Operations / control centre</p>
            <h1 className="mt-3 font-display text-[clamp(1.4rem,2.4vw,2.5rem)] text-ice">
              Your city. In view.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-foreground/60">
              Camera streams, recordings and reviewed traffic records. One place to manage your
              operations.
            </p>
          </div>
          {user && (
            <button
              className={BUTTON}
              disabled={summary.isFetching}
              onClick={() => void queryClient.invalidateQueries({ queryKey: ["traffic", user.id] })}
            >
              <RefreshCw className={`size-3.5 ${summary.isFetching ? "animate-spin" : ""}`} />
              Refresh records
            </button>
          )}
        </div>
        {loading ? (
          <p className="py-10 text-sm text-foreground/60">Checking your session…</p>
        ) : !user ? (
          <>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
              <section className={PANEL}>
                <p className={EYEBROW}>Open to everyone</p>
                <h2 className="mt-4 font-display text-xl text-ice">
                  A working space for traffic teams.
                </h2>
                <p className="mt-4 max-w-lg text-sm leading-7 text-foreground/70">
                  Add your camera video addresses, upload recordings, enter vehicle observations and
                  review incidents. Your saved records remain private to your account.
                </p>
                <div className="mt-7 grid gap-3 sm:grid-cols-2">
                  {Object.values(KIND_NAMES).map((kind) => (
                    <div
                      key={kind}
                      className="flex items-center gap-2 border-t border-foreground/15 py-3 text-xs"
                    >
                      <ChevronRight className="size-3 text-ice" />
                      {kind}
                    </div>
                  ))}
                </div>
                <p className="mt-5 text-xs leading-6 text-foreground/50">
                  Automatic vehicle detection, number-plate reading and signal control require a
                  connected Vision Box. This dashboard does not pretend that those connections
                  exist.
                </p>
              </section>
              <section className={PANEL}>
                <p className={EYEBROW}>Your workspace</p>
                <h2 className="mt-4 font-display text-lg text-ice">Sign in to save your work</h2>
                <p className="mb-7 mt-4 text-sm leading-6 text-foreground/60">
                  No staff invitation needed. Save your name and job title, then start adding
                  traffic sources.
                </p>
                <DashboardSignIn />
              </section>
            </div>
            <section className="mt-8">
              <p className={EYEBROW}>Supplied imagery · example only · not live</p>
              <div className="mt-4 grid gap-5 md:grid-cols-2">
                {[
                  { asset: tracking, title: "Vehicle tracking reference" },
                  { asset: density, title: "Traffic density reference" },
                ].map((item) => (
                  <figure
                    key={item.title}
                    className="overflow-hidden rounded-xl border border-foreground/15"
                  >
                    <img
                      src={item.asset.url}
                      alt={item.title}
                      width={736}
                      height={736}
                      loading="lazy"
                      className="aspect-[16/9] w-full object-cover"
                    />
                    <figcaption className="p-4 text-xs text-foreground/60">
                      {item.title} · supplied still image
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          </>
        ) : (
          <div className="grid items-start gap-7 lg:grid-cols-[190px_minmax(0,1fr)]">
            <aside className="min-w-0 lg:sticky lg:top-5">
              <nav aria-label="Dashboard" className="flex flex-wrap gap-2 lg:flex-col">
                {TABS.map((t) => (
                  <Link
                    key={t.id}
                    to="/dashboard"
                    search={{ tab: t.id }}
                    className={`flex items-center gap-3 rounded-lg px-3 py-3 text-xs ${tab === t.id ? "border border-ice/30 bg-ice/10 text-ice" : "text-foreground/55 hover:text-foreground"}`}
                  >
                    <t.icon className="size-4 shrink-0" />
                    {t.name}
                  </Link>
                ))}
              </nav>
              <div className="mt-6 hidden border-t border-foreground/15 pt-5 lg:block">
                <p className={EYEBROW}>Signed in</p>
                <p className="mt-2 break-words text-sm">
                  {profile.data?.full_name && profile.data.full_name !== "Not set"
                    ? profile.data.full_name
                    : "Your account"}
                </p>
                <p className="mt-1 break-words text-xs text-foreground/45">
                  {profile.data?.job_title !== "Not set"
                    ? profile.data?.job_title
                    : "Set your job title in My profile"}
                </p>
              </div>
            </aside>
            <div className="min-w-0 space-y-6">
              {notice && (
                <p
                  role="status"
                  className="rounded-lg border border-ice/25 bg-ice/5 px-4 py-3 text-sm text-ice"
                >
                  {notice}
                </p>
              )}
              {profile.isSuccess &&
                (!profile.data ||
                  profile.data.full_name === "Not set" ||
                  profile.data.job_title === "Not set") &&
                tab !== "profile" && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-foreground/20 px-4 py-3 text-xs text-foreground/65">
                    <span>Save your name and job title to identify who reviewed an incident.</span>
                    <Link
                      to="/dashboard"
                      search={{ tab: "profile" }}
                      className="text-ice underline underline-offset-4"
                    >
                      Complete my profile
                    </Link>
                  </div>
                )}
              <ErrorNote error={profile.error} />
              {(tab === "overview" || tab === "observations") && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                      {
                        label: "Traffic sources",
                        val: summary.data?.sources,
                        unit: "excluding examples",
                      },
                      {
                        label: "Vehicles recorded",
                        val: summary.data?.vehicles,
                        unit: "all saved observations",
                      },
                      {
                        label: "Average speed",
                        val: summary.data?.observations ? summary.data.average_speed : undefined,
                        unit: "km/h · vehicle-weighted",
                      },
                      {
                        label: "Open incidents",
                        val: summary.data?.open_incidents,
                        unit: "open + in review",
                      },
                    ].map((metric) => (
                      <article key={metric.label} className={PANEL}>
                        <p className={EYEBROW}>{metric.label}</p>
                        <p className="mt-5 font-display text-3xl text-ice">{metric.val ?? "—"}</p>
                        <p className="mt-3 text-xs text-foreground/45">{metric.unit}</p>
                      </article>
                    ))}
                  </div>
                  <ErrorNote error={summary.error} />
                  <p className="text-xs leading-6 text-foreground/45">
                    Totals come from your saved records, not a simulated live feed. Press Refresh
                    records for updates.
                  </p>
                </>
              )}
              {(tab === "overview" || tab === "sources") && (
                <section className={PANEL}>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className={EYEBROW}>Connected inputs</p>
                      <h2 className="mt-2 font-display text-lg text-ice">Traffic sources</h2>
                    </div>
                    <button
                      className={BUTTON}
                      onClick={() => {
                        setForm("source");
                        setNotice("");
                        addSource.reset();
                      }}
                    >
                      <Plus className="size-4" />
                      Add source
                    </button>
                  </div>
                  <p className="mt-4 text-xs leading-6 text-foreground/50">
                    Live camera video, uploaded recordings, manual records or supplied example
                    imagery. No automatic analysis is connected.
                  </p>
                  <ErrorNote error={sources.error} />
                  {sources.isLoading ? (
                    <p className="py-10 text-sm text-foreground/50">
                      Loading your traffic sources…
                    </p>
                  ) : !sources.data?.rows.length ? (
                    <Empty title="No sources yet">
                      Add a camera video address, a recording, or a manual location to start
                      recording traffic.
                    </Empty>
                  ) : (
                    <div className="mt-5 grid gap-4 md:grid-cols-2">
                      {sources.data.rows.map((source) => (
                        <article
                          key={source.id}
                          className="rounded-lg border border-foreground/15 p-4"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className={EYEBROW}>
                                {KIND_NAMES[source.kind as keyof typeof KIND_NAMES]}
                              </p>
                              <h3 className="mt-3 break-words text-sm font-semibold">
                                {source.name}
                              </h3>
                              <p className="mt-2 break-words text-xs text-foreground/50">
                                {source.location}
                              </p>
                            </div>
                            {source.kind === "upload" ? (
                              <FileVideo className="size-5 shrink-0 text-ice/60" />
                            ) : (
                              <Camera className="size-5 shrink-0 text-ice/60" />
                            )}
                          </div>
                          <p className="mt-4 text-xs text-foreground/45">
                            {source.kind === "camera"
                              ? "Saved address · connection not verified"
                              : source.kind === "upload"
                                ? "Private recording · not a live feed"
                                : source.kind === "example"
                                  ? "Example only · excluded from totals"
                                  : "Manual records · no video feed"}
                          </p>
                          {source.kind !== "manual" && (
                            <button
                              className={`${BUTTON} mt-4`}
                              onClick={() => setSelected(source.id)}
                            >
                              {source.kind === "example" ? "View example" : "Open video"}
                              <ArrowUpRight className="size-3" />
                            </button>
                          )}
                        </article>
                      ))}
                    </div>
                  )}
                  {sources.data && sources.data.count > 0 && (
                    <Pagination
                      page={sourcePage}
                      total={sources.data.count}
                      size={12}
                      onPage={(p) => onSearch({ sourcePage: p })}
                    />
                  )}
                </section>
              )}
              {selected && activeSource && (
                <section className={PANEL}>
                  <div className="mb-5 flex items-center justify-between">
                    <h2 className="font-display text-sm text-ice">{activeSource.name}</h2>
                    <button
                      className={BUTTON}
                      aria-label="Close source video"
                      onClick={() => setSelected(null)}
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                  {activeSource.kind === "example" ? (
                    <>
                      <img
                        src={tracking.url}
                        alt="Supplied vehicle tracking example"
                        width={736}
                        height={736}
                        loading="lazy"
                        className="aspect-video w-full rounded-lg object-cover"
                      />
                      <p className="mt-3 text-xs text-foreground/50">
                        Supplied still image · illustrative only · not live traffic data
                      </p>
                    </>
                  ) : (
                    <>
                      <ErrorNote error={playback.error} />
                      {playback.isLoading ? (
                        <p className="text-sm">Opening video…</p>
                      ) : (
                        playback.data?.url && (
                          <StreamPlayer
                            url={playback.data.url}
                            live={activeSource.kind === "camera"}
                          />
                        )
                      )}
                    </>
                  )}
                </section>
              )}
              {form && (
                <section className={PANEL}>
                  <div className="mb-5 flex items-center justify-between">
                    <h2 className="font-display text-base text-ice">
                      {form === "source"
                        ? "Add traffic source"
                        : form === "observation"
                          ? "Record observation"
                          : "Record incident"}
                    </h2>
                    <button
                      aria-label="Close entry form"
                      className={BUTTON}
                      disabled={
                        addSource.isPending || saveObservation.isPending || saveIncident.isPending
                      }
                      onClick={() => setForm(null)}
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                  {form === "source" ? (
                    <form
                      className="space-y-4"
                      onSubmit={(e) => submit(e, (data) => addSource.mutate(data))}
                    >
                      <Field label="Source type">
                        <select
                          className={INPUT}
                          value={sourceKind}
                          onChange={(e) =>
                            setSourceKind(e.target.value as (typeof SOURCE_KINDS)[number])
                          }
                        >
                          {Object.entries(KIND_NAMES).map(([key, label]) => (
                            <option key={key} value={key}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Source name">
                          <input
                            name="name"
                            required
                            maxLength={100}
                            className={INPUT}
                            placeholder="Junction camera 01"
                          />
                        </Field>
                        <Field label="Location">
                          <input
                            name="location"
                            required
                            maxLength={200}
                            className={INPUT}
                            placeholder="Street or junction name"
                          />
                        </Field>
                      </div>
                      {sourceKind === "camera" && (
                        <>
                          <Field label="HTTPS video address">
                            <input
                              name="stream_url"
                              type="url"
                              required
                              className={INPUT}
                              placeholder="https://your-camera.example/stream.m3u8"
                            />
                          </Field>
                          <p className="text-xs leading-6 text-foreground/50">
                            Use a browser-compatible HLS (.m3u8) or MP4 address. RTSP cameras need a
                            Vision Box or another video gateway to convert their feed. Do not paste
                            passwords into the address.
                          </p>
                        </>
                      )}
                      {sourceKind === "upload" && (
                        <>
                          <Field label="Video recording">
                            <input
                              name="recording"
                              type="file"
                              accept="video/mp4,video/webm,video/quicktime"
                              required
                              className={INPUT}
                            />
                          </Field>
                          <p className="text-xs text-foreground/50">
                            MP4, WebM or MOV · up to 50 MB · private to your account. MP4 is
                            recommended for playback.
                          </p>
                        </>
                      )}
                      {sourceKind === "example" && (
                        <p className="text-xs text-foreground/50">
                          Uses the supplied tracking image. Examples cannot contribute observations
                          or incidents to your real totals.
                        </p>
                      )}
                      <button className={BUTTON} disabled={addSource.isPending}>
                        {addSource.isPending ? "Saving source…" : "Save source"}
                      </button>
                      <ErrorNote error={addSource.error} />
                    </form>
                  ) : (
                    <form
                      className="space-y-4"
                      onSubmit={(e) =>
                        submit(e, (data) => {
                          const source_id = value(data, "source_id");
                          if (form === "observation")
                            saveObservation.mutate({
                              data: {
                                source_id,
                                vehicle_count: Number(value(data, "vehicle_count")),
                                average_speed: Number(value(data, "average_speed")),
                                lane: value(data, "lane"),
                                observed_at: new Date(value(data, "time")).toISOString(),
                              },
                            });
                          else
                            saveIncident.mutate({
                              data: {
                                source_id,
                                kind: value(data, "kind") as (typeof INCIDENT_KINDS)[number],
                                description: value(data, "description"),
                                plate: value(data, "plate"),
                                occurred_at: new Date(value(data, "time")).toISOString(),
                              },
                            });
                        })
                      }
                    >
                      <Field label="Traffic source">{sourceSelect}</Field>
                      <p className="text-xs text-foreground/45">
                        Shows non-example sources from source page {sourcePage}. Change the source
                        page in Traffic sources if needed.
                      </p>
                      <Field label="Observed at">
                        <input type="datetime-local" name="time" required className={INPUT} />
                      </Field>
                      {form === "observation" ? (
                        <div className="grid gap-4 sm:grid-cols-3">
                          <Field label="Vehicle count">
                            <input
                              name="vehicle_count"
                              type="number"
                              min={0}
                              max={1000000}
                              required
                              className={INPUT}
                            />
                          </Field>
                          <Field label="Average speed (km/h)">
                            <input
                              name="average_speed"
                              type="number"
                              min={0}
                              max={400}
                              step="0.1"
                              required
                              className={INPUT}
                            />
                          </Field>
                          <Field label="Lane or direction">
                            <input name="lane" required maxLength={100} className={INPUT} />
                          </Field>
                        </div>
                      ) : (
                        <>
                          <Field label="Incident type">
                            <select name="kind" className={INPUT}>
                              {INCIDENT_KINDS.map((kind) => (
                                <option key={kind}>{kind}</option>
                              ))}
                            </select>
                          </Field>
                          <Field label="Number plate (optional)">
                            <input name="plate" maxLength={40} className={INPUT} />
                          </Field>
                          <Field label="Incident details">
                            <textarea
                              name="description"
                              required
                              maxLength={2000}
                              rows={3}
                              className={INPUT}
                            />
                          </Field>
                        </>
                      )}
                      <p className="text-xs text-foreground/50">
                        Manually recorded by you. No automatic detection or plate recognition is
                        being claimed.
                      </p>
                      <button
                        className={BUTTON}
                        disabled={
                          !realSources.length || saveObservation.isPending || saveIncident.isPending
                        }
                      >
                        {saveObservation.isPending || saveIncident.isPending
                          ? "Saving…"
                          : form === "observation"
                            ? "Save observation"
                            : "Save incident"}
                      </button>
                      <ErrorNote
                        error={form === "observation" ? saveObservation.error : saveIncident.error}
                      />
                    </form>
                  )}
                </section>
              )}
              {tab === "observations" && (
                <section className={PANEL}>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className={EYEBROW}>Traffic flow</p>
                      <h2 className="mt-2 font-display text-lg text-ice">Saved observations</h2>
                    </div>
                    <button
                      className={BUTTON}
                      onClick={() => {
                        setForm("observation");
                        saveObservation.reset();
                      }}
                    >
                      <Plus className="size-4" />
                      Record observation
                    </button>
                  </div>
                  <ErrorNote error={observations.error} />
                  {observations.isLoading ? (
                    <p className="py-10 text-sm text-foreground/50">Loading observations…</p>
                  ) : !observations.data?.rows.length ? (
                    <Empty title="No observations recorded">
                      Add a non-example traffic source, then record vehicle counts and measured
                      speeds. Your totals will update from these records.
                    </Empty>
                  ) : (
                    <div className="mt-5 max-w-full overflow-x-auto">
                      <table className="w-full min-w-[560px] text-left text-xs">
                        <thead className="text-foreground/45">
                          <tr>
                            {["Location / source", "Observed at", "Lane", "Vehicles", "Speed"].map(
                              (label) => (
                                <th
                                  key={label}
                                  className="border-b border-foreground/15 py-3 pr-5 font-medium"
                                >
                                  {label}
                                </th>
                              ),
                            )}
                          </tr>
                        </thead>
                        <tbody>
                          {observations.data.rows.map((record) => (
                            <tr key={record.id} className="border-b border-foreground/10">
                              <td className="py-4 pr-5">
                                {record.traffic_sources?.name}
                                <span className="mt-1 block text-foreground/40">
                                  {record.traffic_sources?.location}
                                </span>
                              </td>
                              <td className="whitespace-nowrap py-4 pr-5">
                                {date(record.observed_at)}
                              </td>
                              <td className="py-4 pr-5">{record.lane}</td>
                              <td className="py-4 pr-5 text-ice">{record.vehicle_count}</td>
                              <td className="whitespace-nowrap py-4">
                                {record.average_speed} km/h
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  {observations.data && (
                    <Pagination
                      page={page}
                      total={observations.data.count}
                      size={20}
                      onPage={(p) => onSearch({ page: p })}
                    />
                  )}
                </section>
              )}
              {(tab === "incidents" || tab === "overview") && (
                <section className={PANEL}>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className={EYEBROW}>Human review</p>
                      <h2 className="mt-2 font-display text-lg text-ice">Incident review</h2>
                    </div>
                    <button
                      className={BUTTON}
                      onClick={() => {
                        setForm("incident");
                        saveIncident.reset();
                      }}
                    >
                      <Plus className="size-4" />
                      Record incident
                    </button>
                  </div>
                  <div className="mt-5 max-w-xs">
                    <Field label="Filter incidents by status">
                      <select
                        value={status}
                        className={INPUT}
                        onChange={(e) => onSearch({ status: e.target.value, page: 1 })}
                      >
                        <option value="">All statuses</option>
                        {INCIDENT_STATUSES.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </Field>
                  </div>
                  <ErrorNote error={incidents.error} />
                  <ErrorNote error={review.error} />
                  {incidents.isLoading ? (
                    <p className="py-10 text-sm text-foreground/50">Loading incidents…</p>
                  ) : !incidents.data?.rows.length ? (
                    <Empty
                      title={status ? "No incidents with this status" : "No incidents recorded"}
                    >
                      Record an incident at one of your saved locations, then review it and assign a
                      status. Your name and job title will be saved with the review.
                    </Empty>
                  ) : (
                    <div className="mt-6 space-y-4">
                      {incidents.data.rows.map((incident) => (
                        <article
                          key={incident.id}
                          className="rounded-lg border border-foreground/15 p-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="min-w-0">
                              <p className={EYEBROW}>{incident.status}</p>
                              <h3 className="mt-2 text-sm font-semibold">
                                {incident.kind}{" "}
                                <span className="font-normal text-foreground/40">
                                  / {incident.traffic_sources?.name}
                                </span>
                              </h3>
                              <p className="mt-2 text-xs text-foreground/45">
                                {incident.traffic_sources?.location} · {date(incident.occurred_at)}
                              </p>
                            </div>
                            <label className="text-xs text-foreground/60">
                              Review status
                              <select
                                aria-label={`Review status for ${incident.kind}`}
                                className={INPUT}
                                value={incident.status}
                                disabled={review.isPending}
                                onChange={(e) =>
                                  review.mutate({
                                    data: {
                                      id: incident.id,
                                      status: e.target.value as (typeof INCIDENT_STATUSES)[number],
                                    },
                                  })
                                }
                              >
                                {INCIDENT_STATUSES.map((s) => (
                                  <option key={s}>{s}</option>
                                ))}
                              </select>
                            </label>
                          </div>
                          <p className="mt-4 whitespace-pre-wrap break-words text-xs leading-6 text-foreground/70">
                            {incident.description}
                          </p>
                          {incident.plate && (
                            <p className="mt-3 font-mono text-xs text-ice">
                              Plate: {incident.plate} · manually entered
                            </p>
                          )}
                          {incident.handled_by_name && (
                            <p className="mt-4 border-t border-foreground/10 pt-3 text-xs text-ice/70">
                              Reviewed by {incident.handled_by_name} · {incident.handled_by_title}
                              {incident.reviewed_at && ` · ${date(incident.reviewed_at)}`}
                            </p>
                          )}
                        </article>
                      ))}
                    </div>
                  )}
                  {incidents.data && (
                    <Pagination
                      page={page}
                      total={incidents.data.count}
                      size={20}
                      onPage={(p) => onSearch({ page: p })}
                    />
                  )}
                </section>
              )}
              {tab === "profile" && (
                <section className={PANEL}>
                  <p className={EYEBROW}>Operator details</p>
                  <h2 className="mt-2 font-display text-lg text-ice">My profile</h2>
                  <p className="mt-4 max-w-lg text-sm leading-6 text-foreground/60">
                    Your name and job title identify the person who reviewed an incident. Existing
                    reviews keep the details used at the time.
                  </p>
                  {profile.isLoading ? (
                    <p className="mt-6 text-sm">Loading profile…</p>
                  ) : (
                    <form
                      key={profile.data?.full_name ?? "new"}
                      className="mt-6 max-w-lg space-y-5"
                      onSubmit={(e) =>
                        submit(e, (data) =>
                          saveProfile.mutate({
                            data: {
                              full_name: value(data, "full_name"),
                              job_title: value(data, "job_title"),
                            },
                          }),
                        )
                      }
                    >
                      <Field label="Full name">
                        <input
                          name="full_name"
                          required
                          maxLength={100}
                          className={INPUT}
                          defaultValue={
                            profile.data?.full_name === "Not set"
                              ? ""
                              : (profile.data?.full_name ?? "")
                          }
                        />
                      </Field>
                      <Field label="Job title">
                        <input
                          name="job_title"
                          required
                          maxLength={100}
                          className={INPUT}
                          defaultValue={
                            profile.data?.job_title === "Not set"
                              ? ""
                              : (profile.data?.job_title ?? "")
                          }
                        />
                      </Field>
                      <button className={BUTTON} disabled={saveProfile.isPending}>
                        {saveProfile.isPending ? "Saving profile…" : "Save profile"}
                      </button>
                      <ErrorNote error={saveProfile.error} />
                    </form>
                  )}
                </section>
              )}
              <p className="text-xs leading-6 text-foreground/40">
                Private workspace · camera availability is verified only when you open and play a
                stream. Vision Box detection, RTSP conversion and automatic incident delivery still
                require a real device connection.
              </p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
