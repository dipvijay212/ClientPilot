"use client";

import { useEffect, type ReactNode } from "react";
import { useUiStore } from "@/store/ui.store";

/** Restores persisted UI preferences (sidebar, nav groups) after hydration. */
export function UiPreferencesProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    void useUiStore.persist.rehydrate();
  }, []);

  return children;
}
