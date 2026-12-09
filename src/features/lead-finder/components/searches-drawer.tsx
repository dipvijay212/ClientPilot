"use client";

import { Bookmark, History, Play, SlidersHorizontal, Trash2 } from "lucide-react";
import { useState } from "react";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Drawer } from "@/components/ui/drawer";
import { EmptyState } from "@/components/ui/empty-state";
import { Tabs } from "@/components/ui/tabs";
import { formatRelative } from "@/lib/utils";
import { describeFilters } from "../services/lead-finder.service";
import type { LeadFinderFilters, SavedLeadSearch, SearchHistoryEntry, SearchRunStatus } from "../types";

export type SearchesTab = "saved" | "history";

export interface SearchesDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tab: SearchesTab;
  onTabChange: (tab: SearchesTab) => void;
  saved: readonly SavedLeadSearch[];
  history: readonly SearchHistoryEntry[];
  onApply: (filters: LeadFinderFilters, run: boolean) => void;
  onDeleteSaved: (id: string) => void;
  onDeleteHistory: (id: string) => void;
  onClearHistory: () => Promise<void>;
  canRun: boolean;
}

const STATUS: Record<SearchRunStatus, { label: string; tone: BadgeTone }> = {
  completed: { label: "Completed", tone: "success" },
  cancelled: { label: "Cancelled", tone: "neutral" },
  failed: { label: "Failed", tone: "danger" },
};

function EntryActions({ name, filters, onApply, onDelete, canRun }: { name: string; filters: LeadFinderFilters; onApply: SearchesDrawerProps["onApply"]; onDelete: () => void; canRun: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Button size="xs" onClick={() => onApply(filters, true)} disabled={!canRun} aria-label={`Run search: ${name}`}>
        <Play className="size-3.5" aria-hidden="true" />
        Run
      </Button>
      <Button variant="outline" size="xs" onClick={() => onApply(filters, false)} aria-label={`Load filters: ${name}`}>
        <SlidersHorizontal className="size-3.5" aria-hidden="true" />
        Load filters
      </Button>
      <Button variant="ghost" size="icon-sm" onClick={onDelete} aria-label={`Delete ${name}`} className="ml-auto text-muted-foreground hover:text-danger">
        <Trash2 className="size-4" aria-hidden="true" />
      </Button>
    </div>
  );
}

export function SearchesDrawer({ open, onOpenChange, tab, onTabChange, saved, history, onApply, onDeleteSaved, onDeleteHistory, onClearHistory, canRun }: SearchesDrawerProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  const savedPanel =
    saved.length === 0 ? (
      <EmptyState variant="plain" icon={Bookmark} title="No saved filters" description="Use “Save filters” under the search form to keep a filter set for later." />
    ) : (
      <ul className="flex flex-col gap-3">
        {saved.map((item) => (
          <li key={item.id} className="rounded-lg border border-border p-3">
            <p className="font-medium">{item.name}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{describeFilters(item.filters)}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">Saved {formatRelative(item.createdAt)}</p>
            <div className="mt-3">
              <EntryActions name={item.name} filters={item.filters} onApply={onApply} onDelete={() => onDeleteSaved(item.id)} canRun={canRun} />
            </div>
          </li>
        ))}
      </ul>
    );

  const historyPanel =
    history.length === 0 ? (
      <EmptyState variant="plain" icon={History} title="No searches yet" description="Searches you run appear here so you can repeat them." />
    ) : (
      <div className="flex flex-col gap-3">
        <div className="flex justify-end">
          <Button variant="ghost" size="xs" onClick={() => setConfirmClear(true)} className="text-muted-foreground">
            Clear history
          </Button>
        </div>
        <ul className="flex flex-col gap-3">
          {history.map((item) => {
            const status = STATUS[item.status];
            const summary = describeFilters(item.filters);
            return (
              <li key={item.id} className="rounded-lg border border-border p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium">{summary}</p>
                  <Badge tone={status.tone} size="sm">
                    {status.label}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  <time dateTime={item.createdAt}>{formatRelative(item.createdAt)}</time>
                  {item.status === "completed" && ` · ${item.resultCount} results`}
                  {` · ${(item.durationMs / 1000).toFixed(1)}s`}
                  {item.errorMessage && ` · ${item.errorMessage}`}
                </p>
                <div className="mt-3">
                  <EntryActions name={summary} filters={item.filters} onApply={onApply} onDelete={() => onDeleteHistory(item.id)} canRun={canRun} />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    );

  return (
    <>
      <Drawer open={open} onOpenChange={onOpenChange} title="Searches" description="Saved filter sets and recent searches." size="lg">
        <Tabs
          label="Searches"
          value={tab}
          onValueChange={(value) => onTabChange(value === "history" ? "history" : "saved")}
          items={[
            { id: "saved", label: "Saved filters", icon: Bookmark, count: saved.length, content: savedPanel },
            { id: "history", label: "History", icon: History, count: history.length, content: historyPanel },
          ]}
        />
      </Drawer>
      <ConfirmDialog
        open={confirmClear}
        onOpenChange={setConfirmClear}
        title="Clear search history?"
        description="Saved filter sets are kept. This cannot be undone."
        confirmLabel="Clear history"
        onConfirm={onClearHistory}
      />
    </>
  );
}
