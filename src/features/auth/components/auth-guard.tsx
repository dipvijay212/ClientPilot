"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { appConfig } from "@/config";
import { useAuthStore } from "@/store/auth.store";
import { AuthLoadingScreen } from "./auth-loading-screen";
import { useSessionSync } from "./use-session-sync";

/**
 * Protects the app area: renders children only for an authenticated session
 * and sends everyone else to the login page (keeping the page they wanted).
 *
 * Client-side only while auth is mocked. With the cookie-based backend, add a
 * server-side check in src/proxy.ts as the first line of defence.
 */
export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const status = useAuthStore((state) => state.status);
  const reason = useAuthStore((state) => state.signOutReason);
  useSessionSync();

  useEffect(() => {
    if (status !== "unauthenticated") return;
    const params = new URLSearchParams();
    const effectiveReason = reason ?? "unauthorized";
    params.set("reason", effectiveReason);
    if (effectiveReason !== "signed-out") {
      params.set("next", `${window.location.pathname}${window.location.search}`);
    }
    router.replace(`${appConfig.auth.loginPath}?${params.toString()}`);
  }, [status, reason, router]);

  if (status !== "authenticated") {
    return <AuthLoadingScreen label={status === "loading" ? "Checking your session…" : "Redirecting to sign in…"} />;
  }
  return children;
}
