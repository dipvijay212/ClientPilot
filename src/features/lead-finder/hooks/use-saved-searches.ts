"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { leadFinderService } from "../services/lead-finder.service";
import type { LeadFinderFilters, SavedLeadSearch, SearchHistoryEntry } from "../types";
import type { SearchOutcome } from "./use-lead-search";

/** Saved filter sets and search history, persisted through the lead finder service. */
export function useSavedSearches() {
  const [saved, setSaved] = useState<SavedLeadSearch[]>([]);
  const [history, setHistory] = useState<SearchHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    const [savedResult, historyResult] = await Promise.all([leadFinderService.listSavedSearches(), leadFinderService.listHistory()]);
    if (savedResult.ok) setSaved(savedResult.data);
    else toast.error(savedResult.error.message);
    if (historyResult.ok) setHistory(historyResult.data);
    else toast.error(historyResult.error.message);
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.all([leadFinderService.listSavedSearches(), leadFinderService.listHistory()]).then(([savedResult, historyResult]) => {
      if (!active) return;
      if (savedResult.ok) setSaved(savedResult.data);
      if (historyResult.ok) setHistory(historyResult.data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const saveSearch = useCallback(async (name: string, filters: LeadFinderFilters) => {
    const result = await leadFinderService.saveSearch(name, filters);
    if (!result.ok) {
      toast.error(result.error.message);
      return false;
    }
    setSaved((previous) => [result.data, ...previous]);
    toast.success(`Saved “${result.data.name}”`);
    return true;
  }, []);

  const deleteSaved = useCallback(async (id: string) => {
    const result = await leadFinderService.deleteSavedSearch(id);
    if (!result.ok) return void toast.error(result.error.message);
    setSaved((previous) => previous.filter((item) => item.id !== id));
  }, []);

  const recordSearch = useCallback(async (outcome: SearchOutcome) => {
    const result = await leadFinderService.recordSearch(outcome);
    if (result.ok) await reload();
  }, [reload]);

  const deleteHistoryEntry = useCallback(async (id: string) => {
    const result = await leadFinderService.deleteHistoryEntry(id);
    if (!result.ok) return void toast.error(result.error.message);
    setHistory((previous) => previous.filter((item) => item.id !== id));
  }, []);

  const clearHistory = useCallback(async () => {
    const result = await leadFinderService.clearHistory();
    if (!result.ok) return void toast.error(result.error.message);
    setHistory([]);
    toast.success("Search history cleared");
  }, []);

  return { saved, history, loading, saveSearch, deleteSaved, recordSearch, deleteHistoryEntry, clearHistory };
}
