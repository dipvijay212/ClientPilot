# ClientPilot AI — Project Progress

Last updated: 2026-12-09 (through Phase 2a: dashboard)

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

## Phase 2 — Core CRM ⬜

- ⬜ Leads (list, filters, create/edit form, scoring, follow-ups)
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
