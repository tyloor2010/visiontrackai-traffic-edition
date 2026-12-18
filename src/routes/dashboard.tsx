import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { TrafficDashboard } from "@/components/dashboard/traffic-dashboard";

export const Route = createFileRoute("/dashboard")({
  validateSearch: z.object({
    tab: z.string().optional(),
    page: z.number().optional(),
    status: z.string().optional(),
    sourcePage: z.number().optional(),
  }),
  head: () => ({
    meta: [
      { title: "Traffic Control Centre — VisionTrack" },
      {
        name: "description",
        content:
          "VisionTrack traffic management dashboard: save camera sources and recordings, record vehicle observations, and review incidents with operator names and job titles.",
      },
      { property: "og:title", content: "Traffic Control Centre — VisionTrack" },
      {
        property: "og:description",
        content:
          "Camera streams, uploaded recordings and manual traffic records in one control centre.",
      },
      { property: "og:type", content: "website" },
      {
        property: "og:url",
        content: "https://tyloor2010.github.io/visiontrackai-traffic-regulation-edition/dashboard",
      },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "canonical",
        href: "https://tyloor2010.github.io/visiontrackai-traffic-regulation-edition/dashboard",
      },
    ],
  }),
  component: DashboardPage,
});
function DashboardPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <TrafficDashboard
      search={search}
      onSearch={(changes) => {
        void navigate({ search: (prev) => ({ ...prev, ...changes }) });
      }}
    />
  );
}
