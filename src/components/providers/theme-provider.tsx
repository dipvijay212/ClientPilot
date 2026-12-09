"use client";

import { useEffect, type ReactNode } from "react";
import { useThemeStore } from "@/store/theme.store";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const hydrate = useThemeStore((state) => state.hydrate);
  const syncWithSystem = useThemeStore((state) => state.syncWithSystem);

  useEffect(() => {
    hydrate();
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", syncWithSystem);
    return () => media.removeEventListener("change", syncWithSystem);
  }, [hydrate, syncWithSystem]);

  return children;
}
