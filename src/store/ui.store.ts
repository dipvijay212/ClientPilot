"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { appConfig } from "@/config";

function applySidebarAttribute(collapsed: boolean): void {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.sidebar = collapsed ? "collapsed" : "expanded";
}

interface UiState {
  /** Desktop sidebar collapsed to icons. Persisted. */
  sidebarCollapsed: boolean;
  /** Navigation group id → collapsed. Groups are expanded unless listed. Persisted. */
  collapsedGroups: Record<string, boolean>;
  /** Mobile navigation drawer. Not persisted. */
  mobileNavOpen: boolean;
  /** Global search (command palette). Not persisted. */
  searchOpen: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleGroup: (groupId: string) => void;
  setMobileNavOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
}

/**
 * Persisted with skipHydration so server and first client render match;
 * UiPreferencesProvider rehydrates after mount. The pre-paint script in
 * lib/theme-script.ts applies the sidebar width before hydration.
 */
export const useUiStore = create<UiState>()(
  persist(
    (set, get) => ({
      sidebarCollapsed: false,
      collapsedGroups: {},
      mobileNavOpen: false,
      searchOpen: false,
      toggleSidebar: () => get().setSidebarCollapsed(!get().sidebarCollapsed),
      setSidebarCollapsed: (collapsed) => {
        applySidebarAttribute(collapsed);
        set({ sidebarCollapsed: collapsed });
      },
      toggleGroup: (groupId) =>
        set((state) => ({
          collapsedGroups: { ...state.collapsedGroups, [groupId]: !state.collapsedGroups[groupId] },
        })),
      setMobileNavOpen: (open) => set({ mobileNavOpen: open }),
      setSearchOpen: (open) => set({ searchOpen: open }),
    }),
    {
      name: appConfig.storageKeys.ui,
      version: 1,
      // Guard: Node 26 exposes an experimental server-side localStorage; only use the browser one.
      storage: createJSONStorage(() => {
        if (typeof window === "undefined") throw new Error("localStorage is browser-only");
        return window.localStorage;
      }),
      skipHydration: true,
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        collapsedGroups: state.collapsedGroups,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) applySidebarAttribute(state.sidebarCollapsed);
      },
    },
  ),
);
