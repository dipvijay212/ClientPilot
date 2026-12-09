"use client";

import { useEffect } from "react";
import { appConfig } from "@/config";
import { useAuthStore } from "@/store/auth.store";

/** Load the session once and keep it in sync when another tab signs in/out. */
export function useSessionSync(): void {
  useEffect(() => {
    const { initialize, sync } = useAuthStore.getState();
    void initialize();
    const onStorage = (event: StorageEvent) => {
      if (event.key === appConfig.storageKeys.session || event.key === null) void sync();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
}
