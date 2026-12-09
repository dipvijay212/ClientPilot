"use client";

import { create } from "zustand";
import { checkAiWorkerStatus } from "@/services/ai-worker.service";
import type { AiWorkerStatus } from "@/types";

interface AiWorkerState {
  status: AiWorkerStatus;
  check: () => Promise<void>;
}

export const useAiWorkerStore = create<AiWorkerState>()((set, get) => ({
  status: { connection: "connecting", mock: false, message: "Connecting to AI worker…" },
  check: async () => {
    if (get().status.connection === "disconnected") {
      set((state) => ({ status: { ...state.status, connection: "connecting", message: "Reconnecting…" } }));
    }
    const status = await checkAiWorkerStatus();
    set({ status });
  },
}));
