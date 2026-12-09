"use client";

import type { ReactNode } from "react";
import { ThemeProvider } from "./theme-provider";
import { ToastProvider } from "./toast-provider";
import { UiPreferencesProvider } from "./ui-preferences-provider";

/** Every client-side provider is composed here and mounted once in the root layout. */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <UiPreferencesProvider>{children}</UiPreferencesProvider>
      <ToastProvider />
    </ThemeProvider>
  );
}
