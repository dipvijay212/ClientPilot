"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { safeRedirectPath } from "@/lib/redirect";
import { useAuthStore } from "@/store/auth.store";
import { AuthLoadingScreen } from "./auth-loading-screen";
import { useSessionSync } from "./use-session-sync";

/** For login / password pages: signed-in users go straight to the app. */
export function GuestGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const status = useAuthStore((state) => state.status);
  useSessionSync();

  useEffect(() => {
    if (status !== "authenticated") return;
    const next = new URLSearchParams(window.location.search).get("next");
    router.replace(safeRedirectPath(next));
  }, [status, router]);

  if (status === "authenticated") return <AuthLoadingScreen label="Opening your dashboard…" />;
  return children;
}
