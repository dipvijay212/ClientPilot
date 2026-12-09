"use client";

import { create } from "zustand";
import { activitiesService } from "@/features/tasks";
import type { Activity, ApiError, ApiResult, CreateInput, EntityId, RelatedEntityType } from "@/types";

type LoadStatus = "idle" | "loading" | "ready" | "error";

interface ActivityState {
  activities: Activity[];
  status: LoadStatus;
  error: ApiError | null;
  load: (force?: boolean) => Promise<void>;
  /** Persist an activity and add it to the store. */
  log: (input: CreateInput<Activity>) => Promise<ApiResult<Activity>>;
}

let loading: Promise<void> | null = null;

/** Shared activity timeline (notes, emails, status changes…) for every module. */
export const useActivityStore = create<ActivityState>()((set, get) => ({
  activities: [],
  status: "idle",
  error: null,

  load: (force = false) => {
    if (!force && get().status === "ready") return Promise.resolve();
    if (loading) return loading;
    if (get().status !== "ready") set({ status: "loading" });
    loading = activitiesService
      .getAll()
      .then((result) => {
        if (result.ok) set({ activities: result.data, status: "ready", error: null });
        else set({ status: "error", error: result.error });
      })
      .finally(() => {
        loading = null;
      });
    return loading;
  },

  log: async (input) => {
    const result = await activitiesService.create(input);
    if (result.ok) set((state) => ({ activities: [result.data, ...state.activities] }));
    return result;
  },
}));

/** Newest-first activities for one record. */
export function selectActivitiesFor(activities: readonly Activity[], type: RelatedEntityType, id: EntityId): Activity[] {
  return activities.filter((activity) => activity.related?.type === type && activity.related.id === id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
