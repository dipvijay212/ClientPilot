"use client";

import { Toaster } from "sonner";
import { useThemeStore } from "@/store/theme.store";

export function ToastProvider() {
  const theme = useThemeStore((state) => state.resolved);
  return <Toaster theme={theme} position="top-right" richColors closeButton />;
}
