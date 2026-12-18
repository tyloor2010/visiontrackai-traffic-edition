# VisionTrack AI — Traffic Regulation Edition

VisionTrack is a traffic-management web application for managing camera and video sources, recording traffic observations, and reviewing incidents. The dashboard uses Supabase-backed records and supports browser playback for configured video sources.

**Live demo:** [https://tyloor2010.github.io/visiontrackai-traffic-regulation-edition/](https://tyloor2010.github.io/visiontrackai-traffic-regulation-edition/)

## Architecture and data flow

The client is a React 19 single-page application built with TanStack Start in static SPA mode. TanStack Router maps `/` to the public site and `/dashboard` to the operations dashboard. React Query manages dashboard requests and cache invalidation; URL search parameters preserve the active tab, page, and incident-status filter.

Dashboard actions use TanStack server functions. Zod schemas validate requests, and authenticated operations use Supabase clients for account-scoped reads and writes to PostgreSQL tables and private recording storage. Supabase OAuth handles Google sign-in. Contact form submissions are stored in Supabase; an optional `CONTACT_WEBHOOK_URL` can forward non-spam submissions to an external notification endpoint.

Camera playback uses the browser video element. `hls.js` is loaded for HLS streams when native playback is unavailable. The project includes Drizzle schema and migration files for PostgreSQL, but dashboard request handlers use the Supabase client.

`src/lib/collision.ts` contains standalone helpers for estimating time to impact from object-size growth, calculating a collision probability, and mapping it to `SAFE`, `WARNING`, or `CRITICAL`. Unit tests cover these helpers. They are not connected to a live telemetry input or dashboard visualizer. The proposed edge-processing workflow and detection examples on the public site are explanatory content; no automatic traffic detection, orbital tracking, or connected edge hardware is implemented.

## Implemented capabilities

- Public landing page with sections for the traffic-monitoring concept, system workflow, benchmarks, team, and contact form.
- Interactive feature carousel, mobile navigation, contact dialog, and traffic-preview selector with an expandable example event packet.
- Dashboard tabs for overview, traffic sources, observations, incident review, and operator profile.
- Authenticated source management for HTTPS video URLs, private MP4/WebM/MOV uploads (up to 50 MB), manual sources, and supplied example imagery.
- Playback for saved video sources, including HLS support through `hls.js`.
- Manual traffic observation entry and saved-record totals for sources, vehicle counts, average speed, and open incidents.
- Manual incident entry, status filtering, paginated lists, and review attribution using the operator's saved name and job title.
- Pure collision-risk calculation helpers with unit tests; no orbital telemetry or automated detection pipeline.

## Tech stack

| Area                   | Packages and configuration                                                                      |
| ---------------------- | ----------------------------------------------------------------------------------------------- |
| Framework              | React `^19.2.0`, TanStack Start `1.168.61`                                                      |
| Language               | TypeScript `^5.8.3`                                                                             |
| Build                  | Vite `8.1.7`, `@vitejs/plugin-react`, `@tailwindcss/vite`, `vite-tsconfig-paths`                |
| Styling                | Tailwind CSS `^4.3.5`, `tw-animate-css`, `src/styles.css`                                       |
| Routing                | TanStack Router `1.170.42`, TanStack Router plugin `1.168.43`                                   |
| State and data         | TanStack React Query `^5.101.1`, Supabase JavaScript client `^2.120.1`, Drizzle ORM, PostgreSQL |
| Validation and forms   | Zod `^4.6.7`, React Hook Form `^7.71.2`, `@hookform/resolvers`                                  |
| UI                     | Radix UI, Lucide React, Recharts, `cmdk`, `sonner`, `vaul`, `embla-carousel-react`              |
| Media                  | `hls.js`                                                                                        |
| Testing                | Vitest `^4.1.12`, Testing Library, jsdom                                                        |
| Linting and formatting | ESLint `^9.32.0`, TypeScript ESLint, Prettier `^3.7.3`                                          |
| Deployment             | GitHub Actions and GitHub Pages; workflow publishes `dist/client`                               |

## Repository structure

```text
.
├── .github/
│   └── workflows/
│       └── deploy.yml             # GitHub Pages build and deployment
├── drizzle/
│   ├── migrations/                # PostgreSQL migrations and snapshots
│   └── schema.ts                  # Drizzle schema
├── public/                        # Static assets
├── scripts/
│   └── prepare-static-pages.mjs   # Creates Pages entry and route fallback files
├── src/
│   ├── assets/                    # Image and video asset metadata
│   ├── components/
│   │   ├── dashboard/             # Dashboard, sign-in, and stream player
│   │   ├── site/                  # Public-page sections and dialogs
│   │   └── ui/                    # Shared Radix-based UI components
│   ├── hooks/                     # Shared React hooks
│   ├── integrations/supabase/     # Supabase clients, auth middleware, and types
│   ├── lib/                       # Schemas, server functions, and collision helpers
│   ├── routes/                    # File-based `/` and `/dashboard` routes
│   ├── test/                      # Vitest setup and unit/route tests
│   ├── routeTree.gen.ts           # Generated TanStack route tree
│   ├── router.tsx                 # Router and query-client setup
│   ├── server.ts                  # Server entry point
│   ├── start.ts                   # TanStack Start setup
│   └── styles.css                 # Tailwind entry and design tokens
├── supabase/                      # Supabase project configuration
├── components.json                # UI component configuration
├── drizzle.config.ts              # Drizzle Kit configuration
├── eslint.config.js               # ESLint configuration
├── package.json                   # Dependencies and npm scripts
├── package-lock.json              # npm lockfile
├── roadmap.md                     # Project implementation status
├── tsconfig.json                  # TypeScript configuration
├── vite.config.ts                 # Vite, TanStack Start, and static SPA configuration
└── vitest.config.ts               # Vitest configuration
```

## Local development

Use Node.js 20 and npm.

```sh
git clone https://github.com/tyloor2010/visiontrackai-traffic-regulation-edition.git
cd visiontrackai-traffic-regulation-edition
npm install
npm run dev
```

Set the following environment variables for the corresponding features:

| Variable                        | Purpose                                                 |
| ------------------------------- | ------------------------------------------------------- |
| `VITE_SUPABASE_URL`             | Supabase project URL embedded in the browser build      |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key embedded in the browser build  |
| `SUPABASE_URL`                  | Supabase project URL used by server functions           |
| `SUPABASE_PUBLISHABLE_KEY`      | Supabase publishable key used by server auth middleware |
| `SUPABASE_SERVICE_ROLE_KEY`     | Server-only key used to store contact submissions       |
| `DATABASE_URL`                  | PostgreSQL connection string for Drizzle Kit            |
| `CONTACT_WEBHOOK_URL`           | Optional endpoint for forwarding contact messages       |
| `CONTACT_WEBHOOK_TOKEN`         | Optional bearer token for the contact webhook           |
| `CRON_SECRET`                   | Current bearer secret for `authenticateCronRequest`     |
| `CRON_SECRET_PREVIOUS`          | Optional previous bearer secret during rotation         |

Never expose `SUPABASE_SERVICE_ROLE_KEY`, webhook tokens, or cron secrets in browser variables or committed files. If the two `VITE_SUPABASE_*` values are absent, the build uses non-functional placeholders so the static site can render; configure real Supabase values and a server runtime for dashboard sign-in and persisted operations.

```sh
npm run build
npm run preview
npm run lint
npm test
```

`npm run preview` serves the production build locally. `npm test` runs Vitest once; `npm run test:watch` runs it in watch mode.

## Deployment

The workflow at `.github/workflows/deploy.yml` runs on pushes to `main`. It uses Node 20, runs `npm install` and `npm run build`, uploads `./dist/client` with `actions/upload-pages-artifact@v3`, and deploys with `actions/deploy-pages@v4`. The build copies the generated SPA shell to `index.html` and `404.html` so GitHub Pages can load the root and route fallback. GitHub Pages must be configured to use **GitHub Actions**. Vite's base path is `/visiontrackai-traffic-regulation-edition/`.

The workflow publishes static client files; it does not provision Supabase or host a TanStack server runtime. Pages can serve the static site, but dashboard server-function operations require a compatible server deployment and configured Supabase environment. On other static hosts, deploy `dist/client` under the configured base path, or change `base` in `vite.config.ts` and rebuild.

## License and author

No license file is included in this repository.

**Author:** Mohamed Nasser ([`@tyloor2010`](https://github.com/tyloor2010))
