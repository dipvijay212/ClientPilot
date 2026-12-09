import { appConfig } from "@/config";

/**
 * Only allow same-origin, path-only redirect targets (prevents open
 * redirects such as ?next=https://evil.example or ?next=//evil.example).
 */
export function safeRedirectPath(value: string | null | undefined, fallback: string = appConfig.auth.defaultRedirect): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  if (value === appConfig.auth.loginPath || value.startsWith(`${appConfig.auth.loginPath}?`)) return fallback;
  return value;
}
