import type { CurrencyCode } from "@/types";
import { env } from "./env";

/** Single source of truth for application-wide settings. */
export const appConfig = {
  name: env.NEXT_PUBLIC_APP_NAME,
  shortName: "ClientPilot",
  description:
    "AI-powered client acquisition, CRM, sales automation and business management for freelance web developers.",
  url: env.NEXT_PUBLIC_APP_URL,
  version: "0.1.0",

  api: {
    aiWorkerPollMs: 30_000,
    baseUrl: env.NEXT_PUBLIC_API_BASE_URL,
    useMock: env.NEXT_PUBLIC_USE_MOCK_API,
    mockLatencyMs: env.NEXT_PUBLIC_MOCK_LATENCY_MS,
    timeoutMs: 15_000,
  },

  locale: {
    language: "en-US",
    defaultCurrency: "USD" satisfies CurrencyCode as CurrencyCode,
    dateFormat: "MMM d, yyyy",
    dateTimeFormat: "MMM d, yyyy h:mm a",
  },

  auth: {
    /**
     * DEMO MODE ONLY. These are public sample credentials for the mock
     * auth service, not a secret, and are shown on the login page. The real
     * backend will verify credentials server-side and set an httpOnly cookie.
     */
    demoCredentials: { email: "demo@clientpilot.ai", password: "Demo@12345" },
    sessionTtlMinutes: env.NEXT_PUBLIC_DEMO_SESSION_MINUTES,
    rememberMeTtlDays: 7,
    /** Show the "session about to expire" dialog this long before expiry. */
    expiryWarningSeconds: 120,
    loginPath: "/login",
    defaultRedirect: "/dashboard",
  },

  pagination: {
    defaultPageSize: 10,
    pageSizeOptions: [10, 25, 50] as const,
  },

  /** All localStorage keys live here so they never collide. */
  storageKeys: {
    theme: "clientpilot:theme",
    ui: "clientpilot:ui",
    session: "clientpilot:session",
    passwordReset: "clientpilot:password-reset",
    dataPrefix: "clientpilot:data:",
    dataVersion: "clientpilot:data-version",
  },

  /** Bump to reset seeded mock data in users' localStorage. */
  mockDataVersion: 2,
} as const;

export type AppConfig = typeof appConfig;
