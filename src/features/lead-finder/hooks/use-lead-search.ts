"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ApiError } from "@/types";
import { discoveryService } from "../services/overpass-discovery.service";
import type { DiscoverySearchResult, LeadFinderFilters, SearchProgress, SearchRunStatus } from "../types";

export type SearchPhase = "idle" | "running" | "completed" | "cancelled" | "failed";

export interface LeadSearchState {
  phase: SearchPhase;
  progress: SearchProgress | null;
  result: DiscoverySearchResult | null;
  /** Filters of the run that produced `result` (or is running). */
  filters: LeadFinderFilters | null;
  error: ApiError | null;
}

export interface SearchOutcome {
  status: SearchRunStatus;
  filters: LeadFinderFilters;
  resultCount: number;
  durationMs: number;
  errorMessage?: string;
}

const initialState: LeadSearchState = { phase: "idle", progress: null, result: null, filters: null, error: null };

/**
 * Runs discovery searches one at a time. Starting a new search or cancelling
 * aborts the previous run; results from a cancelled run are kept on screen.
 */
export function useLeadSearch(onFinished?: (outcome: SearchOutcome) => void) {
  const [state, setState] = useState<LeadSearchState>(initialState);
  const controllerRef = useRef<AbortController | null>(null);
  const onFinishedRef = useRef(onFinished);

  useEffect(() => {
    onFinishedRef.current = onFinished;
  }, [onFinished]);

  useEffect(() => () => controllerRef.current?.abort(), []);

  const search = useCallback(async (filters: LeadFinderFilters) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    const startedAt = performance.now();

    setState((previous) => ({ ...previous, phase: "running", filters, error: null, progress: { stage: "query", percent: 0, message: "Starting search", found: 0 } }));

    const result = await discoveryService.search(filters, {
      signal: controller.signal,
      onProgress: (progress) => {
        if (controllerRef.current === controller) setState((previous) => ({ ...previous, progress }));
      },
    });

    // A newer search replaced this one and owns the state now. (cancel() keeps the ref, so it is not "replaced".)
    if (controllerRef.current !== controller) return;
    controllerRef.current = null;
    const durationMs = Math.round(performance.now() - startedAt);

    if (result.ok) {
      setState({ phase: "completed", progress: null, result: result.data, filters, error: null });
      onFinishedRef.current?.({ status: "completed", filters, resultCount: result.data.results.length, durationMs });
      return;
    }

    const wasCancelled = result.error.code === "CANCELLED";
    setState((previous) => ({
      ...previous,
      phase: wasCancelled ? "cancelled" : "failed",
      progress: null,
      error: wasCancelled ? null : result.error,
    }));
    onFinishedRef.current?.({
      status: wasCancelled ? "cancelled" : "failed",
      filters,
      resultCount: 0,
      durationMs,
      errorMessage: wasCancelled ? undefined : result.error.message,
    });
  }, []);

  const cancel = useCallback(() => {
    controllerRef.current?.abort();
  }, []);

  return { ...state, isRunning: state.phase === "running", search, cancel };
}
