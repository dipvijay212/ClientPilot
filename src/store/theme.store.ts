"use client";

import { create } from "zustand";
import { appConfig } from "@/config";
import { storage } from "@/lib/storage";
import type { ResolvedTheme, ThemePreference } from "@/types";

const THEME_VALUES: readonly ThemePreference[] = ["light", "dark", "system"];

export function isThemePreference(value: unknown): value is ThemePreference {
  return typeof value === "string" && (THEME_VALUES as readonly string[]).includes(value);
}

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function applyTheme(resolved: ResolvedTheme): void {
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  root.style.colorScheme = resolved;
}

interface ThemeState {
  preference: ThemePreference;
  resolved: ResolvedTheme;
  hydrated: boolean;
  /** Read the saved preference and apply it. Call once on the client. */
  hydrate: () => void;
  setPreference: (preference: ThemePreference) => void;
  /** Re-resolve when the OS theme changes while preference is "system". */
  syncWithSystem: () => void;
}

export const useThemeStore = create<ThemeState>()((set, get) => ({
  preference: "system",
  resolved: "light",
  hydrated: false,

  hydrate: () => {
    const saved = storage.get<unknown>(appConfig.storageKeys.theme, "system");
    const preference = isThemePreference(saved) ? saved : "system";
    const resolved = preference === "system" ? getSystemTheme() : preference;
    applyTheme(resolved);
    set({ preference, resolved, hydrated: true });
  },

  setPreference: (preference) => {
    const resolved = preference === "system" ? getSystemTheme() : preference;
    storage.set(appConfig.storageKeys.theme, preference);
    applyTheme(resolved);
    set({ preference, resolved });
  },

  syncWithSystem: () => {
    if (get().preference !== "system") return;
    const resolved = getSystemTheme();
    applyTheme(resolved);
    set({ resolved });
  },
}));
