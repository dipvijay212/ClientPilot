"use client";

import { Download, Tag, Trash2, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { LEAD_STATUS_LABELS } from "@/config";
import type { LeadStatus } from "@/types";
import { LEAD_STATUSES } from "../constants";

export interface BulkActionsBarProps {
  count: number;
  busy: boolean;
  onStatus: (status: LeadStatus) => void;
  onTag: (tag: string, mode: "add" | "remove") => void;
  onDelete: () => void;
  onExport: () => void;
  onClear: () => void;
}

export function BulkActionsBar({ count, busy, onStatus, onTag, onDelete, onExport, onClear }: BulkActionsBarProps) {
  const [status, setStatus] = useState<LeadStatus | "">("");
  const [tag, setTag] = useState("");
  const tagValue = tag.trim();
  const tagInvalid = tagValue.length > 30;

  return (
    <section aria-label="Bulk actions" className="flex flex-col gap-3 rounded-xl border border-primary/30 bg-accent/40 p-3 lg:flex-row lg:flex-wrap lg:items-center">
      <p className="text-sm font-medium" aria-live="polite">
        {count} selected
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <Select
          aria-label="New status for selected leads"
          placeholder="Change status…"
          value={status}
          onChange={(event) => setStatus(LEAD_STATUSES.find((item) => item === event.target.value) ?? "")}
          options={LEAD_STATUSES.map((value) => ({ value, label: LEAD_STATUS_LABELS[value] }))}
          className="h-8 text-xs"
          containerClassName="w-44"
        />
        <Button
          size="sm"
          variant="outline"
          disabled={!status || busy}
          onClick={() => {
            if (status) onStatus(status);
            setStatus("");
          }}
        >
          Apply
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Input
          aria-label="Tag"
          placeholder="Tag"
          value={tag}
          onChange={(event) => setTag(event.target.value)}
          invalid={tagInvalid}
          className="h-8 w-32 text-xs"
          maxLength={40}
        />
        <Button size="sm" variant="outline" disabled={!tagValue || tagInvalid || busy} onClick={() => onTag(tagValue, "add")}>
          <Tag className="size-4" aria-hidden="true" />
          Add tag
        </Button>
        <Button size="sm" variant="ghost" disabled={!tagValue || busy} onClick={() => onTag(tagValue, "remove")}>
          Remove tag
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2 lg:ml-auto">
        <Button size="sm" variant="outline" onClick={onExport}>
          <Download className="size-4" aria-hidden="true" />
          Export
        </Button>
        <Button size="sm" variant="danger" onClick={onDelete} disabled={busy}>
          <Trash2 className="size-4" aria-hidden="true" />
          Delete
        </Button>
        <Button size="icon-sm" variant="ghost" onClick={onClear} aria-label="Clear selection">
          <X className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </section>
  );
}
