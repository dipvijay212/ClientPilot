"use client";

import { create } from "zustand";
import { LEAD_STATUS_LABELS } from "@/config";
import { leadsService, type BulkResult, type CreateManyResult } from "@/features/leads/services/leads.service";
import type { Activity, ApiError, ApiResult, CreateInput, EntityId, Lead, UpdateInput } from "@/types";
import { useActivityStore } from "./activity.store";

type LoadStatus = "idle" | "loading" | "ready" | "error";

/** Optional activity recorded with a write (in addition to automatic status-change entries). */
export type ActivityNote = Pick<Activity, "type" | "title" | "description">;

interface LeadState {
  leads: Lead[];
  status: LoadStatus;
  error: ApiError | null;
  /** Load leads once; pass `force` to reload from the service. */
  load: (force?: boolean) => Promise<void>;
  /** Persist leads and add them to the store. Logs a "lead created" activity for each. */
  addLeads: (inputs: readonly CreateInput<Lead>[], note?: ActivityNote) => Promise<ApiResult<CreateManyResult>>;
  updateLead: (id: EntityId, input: UpdateInput<Lead>, note?: ActivityNote) => Promise<ApiResult<Lead>>;
  updateLeads: (updates: readonly { id: EntityId; input: UpdateInput<Lead> }[], note?: ActivityNote) => Promise<ApiResult<BulkResult<Lead>>>;
  removeLeads: (ids: readonly EntityId[]) => Promise<ApiResult<BulkResult<{ id: EntityId }>>>;
}

let loading: Promise<void> | null = null;

function logFor(leadId: EntityId, note: ActivityNote): void {
  void useActivityStore.getState().log({ ...note, related: { type: "lead", id: leadId } });
}

function logChanges(before: Lead | undefined, after: Lead, note?: ActivityNote): void {
  if (before && before.status !== after.status) {
    logFor(after.id, { type: "status_change", title: `Status changed to ${LEAD_STATUS_LABELS[after.status]}`, description: `Was ${LEAD_STATUS_LABELS[before.status]}` });
  }
  if (note) logFor(after.id, note);
}

/**
 * Centralized lead store. The leads service is the source of truth (mock
 * localStorage or the backend); this store is the shared in-memory copy every
 * module reads, so a change made anywhere appears everywhere at once.
 */
export const useLeadStore = create<LeadState>()((set, get) => ({
  leads: [],
  status: "idle",
  error: null,

  load: (force = false) => {
    if (!force && get().status === "ready") return Promise.resolve();
    if (loading) return loading;
    if (get().status !== "ready") set({ status: "loading" });
    loading = leadsService
      .getAll()
      .then((result) => {
        if (result.ok) set({ leads: result.data, status: "ready", error: null });
        else set({ status: "error", error: result.error });
      })
      .finally(() => {
        loading = null;
      });
    return loading;
  },

  addLeads: async (inputs, note) => {
    const result = await leadsService.createMany(inputs);
    if (result.ok && result.data.created.length > 0) {
      set((state) => ({ leads: [...result.data.created, ...state.leads] }));
      for (const lead of result.data.created) logFor(lead.id, note ?? { type: "lead_created", title: "Lead created" });
    }
    return result;
  },

  updateLead: async (id, input, note) => {
    const before = get().leads.find((lead) => lead.id === id);
    const result = await leadsService.update(id, input);
    if (result.ok) {
      set((state) => ({ leads: state.leads.map((lead) => (lead.id === id ? result.data : lead)) }));
      logChanges(before, result.data, note);
    }
    return result;
  },

  updateLeads: async (updates, note) => {
    const before = new Map(get().leads.map((lead) => [lead.id, lead]));
    const result = await leadsService.updateMany(updates);
    if (result.ok) {
      const changed = new Map(result.data.succeeded.map((lead) => [lead.id, lead]));
      set((state) => ({ leads: state.leads.map((lead) => changed.get(lead.id) ?? lead) }));
      for (const lead of result.data.succeeded) logChanges(before.get(lead.id), lead, note);
    }
    return result;
  },

  removeLeads: async (ids) => {
    const result = await leadsService.removeMany(ids);
    if (result.ok) {
      const removed = new Set(result.data.succeeded.map((item) => item.id));
      set((state) => ({ leads: state.leads.filter((lead) => !removed.has(lead.id)) }));
    }
    return result;
  },
}));
