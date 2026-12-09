# ClientPilot AI — Project Progress

Last updated: 2026-12-09 (through Phase 2c: All Leads)

Legend: ✅ done · 🚧 in progress · ⬜ not started

## Phase 0 — Project initialization ✅

| # | Item | Status | Notes |
| --- | --- | --- | --- |
| 1 | Next.js app (App Router, Turbopack) | ✅ | Next 16.5.1, React 19.3, `cacheComponents` on |
| 2 | `src/` directory | ✅ | |
| 3 | TypeScript path aliases | ✅ | `@/*` plus `@/components/*`, `@/features/*`, `@/config/*`, `@/lib/*`, `@/types/*` |
| 4 | Tailwind CSS | ✅ | v4, CSS-first, semantic tokens in `globals.css` |
| 5 | Dependencies | ✅ | lucide-react, recharts, zustand, react-hook-form, zod, @hookform/resolvers, sonner, date-fns, @dnd-kit/*, clsx, tailwind-merge |
| 6 | ESLint | ✅ | next core-web-vitals + typescript, `no-explicit-any` = error, consistent type imports |
| 7 | Feature-based folder structure | ✅ | `src/features/<feature>` |
| 8 | Shared TypeScript interfaces | ✅ | `src/types` |
| 9 | Centralized configuration | ✅ | `src/config` (env validated with Zod) |
| 10 | Mock service and data layers | ✅ | `src/mocks`, `src/services/mock` (localStorage) |
| 11 | API service abstraction | ✅ | `Repository<T>`, `httpClient`, `ApiResult<T>` |
| 12 | Light/dark theme | ✅ | Zustand store + no-flash inline script + toggle |
| 13 | README | ✅ | |
| 14 | `.env.example` | ✅ | Public vars only, no secrets |
| 15 | Progress document | ✅ | This file |
| 16 | `.cursor/rules/clientpilot.mdc` | ✅ | |
| — | Lint / typecheck / build | ✅ | All passing |

## Phase 1 — App shell & design system ✅

| Item | Status | Notes |
| --- | --- | --- |
| Inter font, design tokens (light/dark), shadows, animations | ✅ | `globals.css` |
| Grouped sidebar navigation config (6 groups, 21 items) | ✅ | `config/navigation.ts` |
| Collapsible desktop sidebar (persisted, no-flash) | ✅ | `data-sidebar` on `<html>` + `sidebar-collapsed:` variant |
| Expandable nav groups (persisted) | ✅ | `useUiStore.collapsedGroups` |
| Mobile navigation drawer | ✅ | Native `<dialog>` drawer |
| Active route highlighting | ✅ | Longest-href match |
| Sticky header: breadcrumbs, ⌘K search, notifications, theme, profile, AI worker status | ✅ | Notifications use mock data |
| Design system components (27) | ✅ | `components/ui` |
| Route placeholders for every sidebar page | ✅ | `app/(app)/*` |

## Phase 1b — Authentication (demo mode) ✅

| Item | Status | Notes |
| --- | --- | --- |
| Split-screen login (RHF + Zod, show/hide password, remember me, loading, errors) | ✅ | |
| Forgot password + reset password pages | ✅ | Demo shows the reset link instead of emailing it |
| Auth store (Zustand) + mock & HTTP (cookie) services | ✅ | |
| Protected `(app)` layout, guest-only `(auth)` layout | ✅ | Client-side guards |
| Logout, cross-tab sync, session-expiry dialog | ✅ | |
| Logic tests for mock auth, redirects, schemas | ✅ | Ad-hoc script; no test runner in the project yet |

## Phase 2a — Business dashboard ✅

| Item | Status | Notes |
| --- | --- | --- |
| Welcome, date range filter, refresh, Find new leads, Generate report (CSV) | ✅ | Reset demo data in the ⋯ menu |
| 10 KPI cards linking to their modules | ✅ | % change hidden when no earlier data exists |
| Revenue trend, funnel, lead sources, client acquisition, proposal acceptance, project status | ✅ | Recharts + HTML segmented bars, tooltips, data tables |
| Recent leads, follow-ups, meetings, replies, active projects, pending invoices, AI activity, automation history | ✅ | Empty states per panel |
| System status (database, Gmail, Cloudinary, AI worker, pending AI jobs, last sync) | ✅ | Labelled Simulated / Not configured in demo mode |
| Loading skeletons, keep-frame refresh, error + retry | ✅ | |
| Deterministic 12-month mock dataset, date rebasing to today | ✅ | `mocks/data/generated.ts`, `mocks/anchor.ts` |
| Logic tests (metrics, rebasing, CSV, honest status) | ✅ | Ad-hoc script, 37 checks |

## Phase 2b — Lead Finder ✅

| Item | Status | Notes |
| --- | --- | --- |
| Search filters (country, state, city, category, target service, website availability and quality, contact info, minimum score, max results, lead source) | ✅ | RHF + Zod; cascading location selects; Google Places is listed as "not configured" |
| Mock Overpass discovery service (async stages, progress, cancel) | ✅ | Fictional seeded records, `.example` domains, no network calls; Overpass QL shown for reference |
| Website verification status (verified / unverified / unreachable) | ✅ | Missing website = "Not listed · unverified", never "no website" |
| Explainable lead scoring and recommended service | ✅ | `scoreBusiness()` pure function, breakdown shown in drawer |
| Results: table + grid, sorting, pagination, row selection | ✅ | |
| Save selected / save all eligible / save one from drawer | ✅ | Into centralized `useLeadStore` via `leadsService.createMany` |
| Duplicate detection | ✅ | Against saved leads and within results (record, domain, email, phone, name + city) |
| CSV export | ✅ | Selected rows or all rows, formula-injection safe |
| Business detail drawer | ✅ | Contact, location, score breakdown, source tags |
| Add lead manually | ✅ | Duplicate warning with "Save anyway" |
| Search history + saved search filters | ✅ | Repositories `lead-finder-history` (latest 25), `lead-finder-saved-searches` |
| Logic tests (filters, cancel, determinism, duplicates, honesty, schema, CSV) | ✅ | Ad-hoc script, 34 checks |

## Phase 2c — All Leads ✅

| Item | Status | Notes |
| --- | --- | --- |
| Lead fields (business, contact person, email, phone, website, industry, address, source, score, priority, value, recommended service, status, notes, tags, contact eligibility, dates) | ✅ | `priority`, `industry`, `recommendedService`, `contactEligibility`, `address.street` added to `Lead` |
| 13 lead statuses | ✅ | Dashboard funnel and mock generator migrated; `mockDataVersion` → 3 |
| Listing: search, advanced filters, sorting, pagination, selection | ✅ | `/leads` |
| Bulk status update, bulk tagging, bulk deletion | ✅ | `leadsService.updateMany` / `removeMany` |
| Add / edit modal, delete confirmation | ✅ | Duplicate prevention with "Save anyway" |
| Import CSV with preview and validation | ✅ | Header aliases, per-row errors, duplicate detection vs saved leads and within the file |
| Export CSV | ✅ | Filtered or selected rows; round-trips through import |
| Lead details page | ✅ | `/leads/[id]`, params read inside Suspense (Cache Components) |
| Lead scoring breakdown | ✅ | Calculated factors + adjustment to the stored score |
| Notes and activity timeline, contact history, proposal history, website audit history | ✅ | Shared `useActivityStore` |
| Quick actions: website audit, proposal, email, follow-up, meeting, convert to client | ✅ | Audits simulated; email is logged, not sent |
| Do not contact blocks outreach | ✅ | UI, action hook and service-level rule |
| Logic tests | ✅ | Ad-hoc script, 50 checks (+ Lead Finder 34) |

## Phase 2 — Core CRM ⬜

- ✅ Leads (see Phase 2c)
- ⬜ Clients (list, detail with history)
- ⬜ Deals pipeline (dnd-kit Kanban)

## Phase 3 — Delivery & finance ⬜

- ⬜ Projects
- ⬜ Invoices (line items, totals, status)
- ⬜ Tasks (dnd-kit board)
- ⬜ Revenue reports

## Phase 4 — AI features (mocked) ⬜

- ⬜ Lead scoring suggestions
- ⬜ Outreach / follow-up message drafts
- ⬜ Proposal generator
- ⬜ Next-best-action recommendations

## Phase 5 — Settings & polish ⬜

- ⬜ Server-side route protection in `src/proxy.ts` (with real backend)
- ⬜ Add a test runner (Vitest) and component tests

- ⬜ Profile and preferences
- ⬜ Data export / reset mock data
- ⬜ Accessibility audit, responsive QA

## Decisions log

| Date | Decision |
| --- | --- |
| 2026-12-09 | Services return `ApiResult<T>` instead of throwing, so UI handles errors explicitly. |
| 2026-12-09 | Mock vs HTTP chosen in one place (`createRepository`) via `NEXT_PUBLIC_USE_MOCK_API`. |
| 2026-12-09 | Theme stored as plain JSON string in localStorage, applied pre-paint by an inline script. |
| 2026-12-09 | Mock data uses fixed ISO dates; no `Date.now()`/random values during server render (Cache Components). |
| 2026-12-09 | Sidebar collapse is CSS-driven (`data-sidebar` + custom variant) so it renders correctly before hydration. |
| 2026-12-09 | Modal/Drawer built on native `<dialog>` for built-in focus trapping and Escape handling. |
| 2026-12-09 | Components using `usePathname`/`useSearchParams` are wrapped in `<Suspense>` (required by Cache Components). |
| 2026-12-09 | Auth is demo-only: session descriptor in Web Storage, no passwords or tokens stored; HTTP service targets httpOnly-cookie auth. |
| 2026-12-09 | Only the route guards navigate on sign-in/sign-out (store records the reason) to avoid competing redirects. |
| 2026-12-09 | Mock dates are anchored to 2026-12-09 and shifted to "today" at seed time, so the demo never goes stale. |
| 2026-12-09 | Dashboard numbers come from one pure function (`buildDashboard`) over the shared collections, so every panel agrees. |
| 2026-12-09 | Demo mode never shows a live connection: services are "simulated" or "not configured". The AI worker state "connected" was replaced by "simulated" in mock mode. |
| 2026-12-09 | Lead pipeline gained an `interested` stage (between contacted and qualified) for the funnel. |
| 2026-12-09 | Lead Finder discovery is mocked as a fictional Overpass source; no scraping or external API calls. The future backend will run Overpass queries and website checks server-side. |
| 2026-12-09 | `ContactInfo.email` is optional and `Address.state` was added: discovered businesses often publish no email. New lead source `lead_finder`; leads carry optional `discovery` metadata. |
| 2026-12-09 | A missing website field means "unverified", never "no website"; website quality is "unknown" unless the website was verified. |
| 2026-12-09 | Added a centralized `useLeadStore` (Zustand) over `leadsService`; modules read and add leads through it. |
| 2026-12-09 | `SimulatedBadge` moved to `components/ui` now that dashboard and Lead Finder both use it. Added the `CANCELLED` API error code. |
| 2026-12-09 | Lead statuses replaced with a 13-step model (`LEAD_PIPELINE` + closed statuses). Old values map: won → converted, lost → rejected, proposal_sent → negotiation. |
| 2026-12-09 | "Do not contact" is a service-level rule (eligibility forced to Not eligible, follow-up cleared), not just a UI state, so imports, bulk edits and future integrations cannot bypass it. |
| 2026-12-09 | Duplicate matching moved from Lead Finder to the leads feature, shared by Lead Finder, the lead form, CSV import and conversion. |
| 2026-12-09 | Lead score breakdown is calculated from lead data; any difference from the stored score is shown as an explicit adjustment rather than hidden. |
| 2026-12-09 | Email sending is not integrated: "Compose email" opens the user's mail app and logs the message. Website audits are simulated and never request the site. |
| 2026-12-09 | Generated mock leads have unique company names and phone numbers (previously some collided and looked like duplicates). |
