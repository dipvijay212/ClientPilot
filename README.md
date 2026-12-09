# ClientPilot AI

AI-powered client acquisition, CRM, sales automation and business management platform for a freelance web developer.

> **Status:** App shell, design system, demo authentication, the business dashboard, Lead Finder and All Leads are in place (frontend only, mock data). See [docs/PROGRESS.md](docs/PROGRESS.md).

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript (strict, `noUncheckedIndexedAccess`) |
| Styling | Tailwind CSS v4 (CSS-first config, light/dark tokens) |
| Icons | lucide-react |
| Charts | Recharts |
| State | Zustand |
| Forms & validation | React Hook Form + Zod (`@hookform/resolvers`) |
| Notifications | Sonner |
| Dates | date-fns |
| Drag and drop | dnd-kit |

No component libraries (no shadcn/ui, MUI or Bootstrap), no backend, no paid APIs, no Docker.

## Requirements

- Node.js **20.9 or newer** (tested on Node 26)
- npm 10+

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Create your local env file
cp .env.example .env.local

# 3. Start the dev server
npm run dev
```

Then open <http://localhost:3000/login> (Safari: `open -a Safari http://localhost:3000/login`).

### Demo sign-in

Authentication is **simulated (demo mode)** while there is no backend:

| Email | Password |
| --- | --- |
| `demo@clientpilot.ai` | `Demo@12345` |

The login page also has a "Fill in demo credentials" button. There is no public registration (single-admin system).

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run lint:fix` | ESLint with auto-fix |
| `npm run typecheck` | TypeScript check without emitting |
| `npm run check` | Lint + typecheck + build (run before every commit) |

## Environment variables

All variables are listed in [.env.example](.env.example). They are all `NEXT_PUBLIC_*`, which means they are **embedded in the browser bundle and public**. Never put API keys or other secrets in them. Secrets will live only in the future backend.

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_NAME` | `ClientPilot AI` | Display name |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | Public URL of the frontend |
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:4000/api` | Future backend base URL |
| `NEXT_PUBLIC_USE_MOCK_API` | `true` | `true` = localStorage mock data, `false` = HTTP backend |
| `NEXT_PUBLIC_MOCK_LATENCY_MS` | `300` | Simulated latency for mock calls |
| `NEXT_PUBLIC_DEMO_SESSION_MINUTES` | `30` | Demo session length without "Remember me" (set to `3` to see the expiry warning) |

Values are validated with Zod in `src/config/env.ts`; an invalid value fails the build.

## Project structure

```
src/
├── app/                 # Routes, layouts, global CSS (thin: compose features)
│   ├── (auth)/          # /login, /forgot-password, /reset-password (guest only)
│   └── (app)/           # Protected app: AppShell + one folder per sidebar page
├── components/
│   ├── ui/              # Design system primitives (see below)
│   ├── layout/          # AppShell, Sidebar, MobileNav, Header, Breadcrumbs, GlobalSearch, …
│   └── providers/       # Client providers (theme, toasts) composed in AppProviders
├── config/              # appConfig, env validation, navigation, labels
├── features/            # One folder per domain module
│   ├── <feature>/
│   │   ├── components/  # Feature-specific UI (added when the module is built)
│   │   ├── hooks/
│   │   ├── schemas/     # Zod schemas + inferred form types
│   │   ├── services/    # Feature service built on the Repository abstraction
│   │   └── index.ts     # Public API of the feature
│   └── shared-schemas.ts
├── hooks/               # Cross-feature hooks (useApiQuery)
├── lib/                 # Utilities (cn, formatters, storage, theme script)
├── mocks/               # Seed data for the mock layer
├── services/            # Data-access abstraction
│   ├── api/             # Repository interface, HTTP client, result helpers, query helpers
│   ├── mock/            # localStorage Repository implementation
│   ├── http/            # REST Repository implementation (future backend)
│   └── repository-factory.ts  # Picks mock or HTTP from config
├── store/               # Zustand stores (theme, ui, auth, leads, activities)
└── types/               # Shared TypeScript interfaces
```

Features currently scaffolded: `auth`, `dashboard`, `lead-finder`, `leads`, `website-audits`, `clients`, `deals`, `projects`, `invoices`, `tasks` (+ activities).

## Design system

All primitives live in `src/components/ui` and are exported from `@/components/ui`:

Alert · Avatar · Badge · Button (`buttonStyles()` for links) · Card · Checkbox · ConfirmDialog · DataTable · Drawer · Dropdown · EmptyState · FilterBar · FormField · Input · Kbd · Modal · PageHeader · Pagination · PasswordInput · Popover · SearchInput · Select · Skeleton · StatCard · Tabs · Textarea · Toggle · Tooltip

- Inter font, primary `#4F46E5`, background `#F8FAFC`, white cards, text `#0F172A`; dark theme via the same tokens.
- Modal and Drawer use the native `<dialog>` element (focus trap, Escape, focus restore). Put `data-autofocus` on the element that should receive focus.
- The desktop sidebar collapses to an icon rail; its state, expanded groups and theme persist in localStorage and are applied before first paint.
- Global search opens with <kbd>⌘K</kbd> / <kbd>Ctrl+K</kbd>.

## Lead Finder

`/lead-finder` (`src/features/lead-finder`) finds businesses that may need a website, a redesign, SEO or custom management software.

- **Filters:** country, state, city, business category, target service, website availability, website quality, contact information, minimum lead score, maximum results and lead source. Filters are validated with Zod.
- **Search:** `discoveryService` runs the search in stages (build query, find businesses, normalize, check websites, score). It reports progress and can be cancelled through an `AbortSignal`. In demo mode it is `mockOverpassDiscoveryService`: it generates **fictional** OpenStreetMap-style records (`src/mocks/data/overpass.ts`) from a seed, with `.example` domains and fictional phone numbers. It makes no network requests and scrapes nothing. The Overpass QL a live integration would send is shown for reference. With the mock API off, the search posts to the backend at `/lead-finder/search`.
- **Website honesty:** a missing website field is never treated as "no website". Such businesses show **Not listed · unverified**. Website quality is known only for websites that pass the (simulated) check.
- **Scoring:** `scoreBusiness()` is a pure function. Every point comes from a named factor, and the detail drawer shows the breakdown.
- **Results:** table and grid views, sorting, pagination, row selection, a business detail drawer, CSV export (selected rows or all rows), **Save selected** and **Save all eligible**.
- **Duplicates:** each result is compared with saved leads and with earlier results by source record, website domain, email, phone, or name plus city. Duplicates are not eligible for bulk save. A possible duplicate can still be saved from the drawer.
- **Persistence:** saved leads go through `leadsService` into the centralized `useLeadStore` (`src/store/leads.store.ts`), with source `lead_finder` and `discovery` metadata. Saved filters and search history (latest 25 searches) are stored through repositories.
- **Add lead manually** opens a form that checks for duplicates before saving. Websites entered by hand are stored as unverified.

## All Leads

`/leads` and `/leads/[id]` (`src/features/leads`) manage every lead.

- **Statuses (13):** New, Researching, Qualified, Proposal ready, Contacted, Replied, Interested, Meeting scheduled, Negotiation, Converted, Rejected, Inactive, Do not contact. The forward pipeline order is `LEAD_PIPELINE` in `config/constants.ts`.
- **List:** search, quick filters (status, priority, contact eligibility) and more filters (source, industry, city, tag, score, follow-up, created). Sorting, pagination and row selection. Bulk status change, bulk add/remove tag, bulk delete and CSV export (filtered or selected rows).
- **Add, edit and delete:** one Zod-validated modal for add and edit, with a duplicate check (website, email, phone, or name plus city) and a "Save anyway" option. Delete always asks for confirmation.
- **Import CSV:** upload or paste, then a preview where every row is validated and checked for duplicates against saved leads and the file itself. Columns are matched by name with aliases, and a template is available to download. Rows without a contact eligibility are imported as "Needs review".
- **Detail page:** quick actions, notes and an activity timeline, contact history (emails, calls, follow-ups, meetings), proposal history, website audit history, all lead fields, a status switcher, and the score breakdown (`calculateLeadScore()`, a pure function).
- **Quick actions:** run website audit, generate proposal (a template-based draft), compose email, schedule follow-up, schedule meeting, convert to client (links to an existing client when one matches). Email sending is not connected, so compose opens your email app and logs the message to the contact history. Website audits are **simulated** in demo mode and make no request to the site.
- **Do not contact:** blocks every outreach action in the UI and in `useLeadActions`. The leads service also enforces it on every write: such leads are always "Not eligible" and have no follow-up date.
- **State:** `useLeadStore` and `useActivityStore` (`src/store`) are shared Zustand stores over the services (localStorage in mock mode). Status changes are logged to the activity timeline automatically.

## Dashboard

`/dashboard` (`src/features/dashboard`) is a business overview built entirely from the shared mock data:

- 10 KPI cards, 6 charts (revenue trend, lead funnel, lead sources, monthly client acquisition, proposal acceptance, project status), 8 activity panels and a system-status panel.
- Date range filter (7 / 30 / 90 days, 12 months) scopes every number and chart below it, except forward-looking lists (follow-ups, meetings), current snapshots (active projects, pending invoices, project status) and the 12-month client-acquisition chart. Each panel says which.
- `buildDashboard()` (`services/dashboard.metrics.ts`) is a pure function, so the numbers are testable; `getDashboardData()` loads the collections through the repositories.
- **Generate report** downloads a CSV of the current view. **Refresh** reloads data; **⋯ → Reset demo data** reseeds the mock data.
- Charts follow the project's data-viz rules: one hue for single-series charts, a validated categorical palette (`--chart-1…5`), hairline grids, tooltips, and a "View data" table on every chart.

### Honest status

Nothing in demo mode is presented as a live connection. The cloud database shows **Simulated** (browser storage), Gmail and Cloudinary show **Not configured**, and the local AI worker shows **Simulated**. AI jobs and automation runs carry a **Simulated** badge.

### Mock data

`src/mocks/data/generated.ts` builds about 12 months of activity from a seeded random generator, so it's identical on every build, and the records are derived from each other: won leads become clients, clients get projects, projects get invoices. All dates are written relative to `MOCK_ANCHOR` (2026-12-09) and shifted by whole days when seeded (`rebaseMockDates`), so the demo always looks current. Bump `appConfig.mockDataVersion` after changing mock data.

## Authentication (demo mode)

- `authService` (`src/features/auth/services`) has two implementations behind one interface: a **mock** one (now) and a **cookie-based HTTP** one (future backend: `POST /auth/login` sets an httpOnly, Secure cookie; the frontend never sees a token).
- The mock keeps only a session descriptor (user profile + expiry) in sessionStorage, or localStorage with "Remember me". **Passwords are never stored.**
- `AuthGuard` protects `(app)`; `GuestGuard` sends signed-in users from the auth pages to `?next` (validated against open redirects) or `/dashboard`.
- `SessionMonitor` shows a countdown dialog 2 minutes before expiry ("Stay signed in" / "Sign out") and signs out when the session ends.
- Route protection is client-side while auth is mocked. Add a server-side cookie check in `src/proxy.ts` when the backend exists.

## Data layer

Every feature talks to a `Repository<T>` (`src/services/api/repository.ts`):

```ts
import { leadsService } from "@/features/leads";

const result = await leadsService.list({ search: "fitness", sortBy: "score", sortDirection: "desc" });
if (result.ok) {
  console.log(result.data.items);
} else {
  toast.error(result.error.message);
}
```

- Service calls **never throw**; they resolve to `ApiResult<T>` (`{ ok: true, data }` or `{ ok: false, error }`).
- With `NEXT_PUBLIC_USE_MOCK_API=true`, data is seeded from `src/mocks` into localStorage on first use and persisted there. Bump `appConfig.mockDataVersion` to reseed, or call `resetMockData()`.
- Switching to a real backend means setting `NEXT_PUBLIC_USE_MOCK_API=false`; the REST repository expects `GET/POST /<resource>`, `GET/PATCH/DELETE /<resource>/:id` and `GET /<resource>/all`.

## Theming

Light, dark and system themes. Tokens are CSS variables in `src/app/globals.css` exposed as Tailwind utilities (`bg-card`, `text-muted-foreground`, `border-border`, `bg-primary`, …). An inline script applies the saved theme before first paint, so there is no flash. Use semantic tokens rather than raw palette colors.

## Development rules

Architecture and coding rules for every future step are in [.cursor/rules/clientpilot.mdc](.cursor/rules/clientpilot.mdc).
