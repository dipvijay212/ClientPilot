import { z } from "zod";

/**
 * Public, browser-safe environment configuration.
 *
 * Only NEXT_PUBLIC_* variables belong here; they are inlined into the client
 * bundle at build time. NEVER put secrets (API keys, tokens) in NEXT_PUBLIC_*
 * variables. Secrets belong to the future backend only.
 *
 * Each variable must be referenced statically (process.env.NEXT_PUBLIC_X) so
 * Next.js can inline it.
 */
const booleanString = z
  .enum(["true", "false"])
  .default("true")
  .transform((value) => value === "true");

const envSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default("ClientPilot AI"),
  NEXT_PUBLIC_APP_URL: z.url().default("http://localhost:3000"),
  NEXT_PUBLIC_API_BASE_URL: z.url().default("http://localhost:4000/api"),
  NEXT_PUBLIC_USE_MOCK_API: booleanString,
  NEXT_PUBLIC_MOCK_LATENCY_MS: z.coerce.number().int().min(0).max(5000).default(300),
  NEXT_PUBLIC_DEMO_SESSION_MINUTES: z.coerce.number().int().min(1).max(1440).default(30),
});

const parsed = envSchema.safeParse({
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME || undefined,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL || undefined,
  NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || undefined,
  NEXT_PUBLIC_USE_MOCK_API: process.env.NEXT_PUBLIC_USE_MOCK_API || undefined,
  NEXT_PUBLIC_MOCK_LATENCY_MS: process.env.NEXT_PUBLIC_MOCK_LATENCY_MS || undefined,
  NEXT_PUBLIC_DEMO_SESSION_MINUTES: process.env.NEXT_PUBLIC_DEMO_SESSION_MINUTES || undefined,
});

if (!parsed.success) {
  throw new Error(
    `Invalid environment configuration:\n${z.prettifyError(parsed.error)}`,
  );
}

export const env = parsed.data;
