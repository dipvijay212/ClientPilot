"use client";

import { Mail, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { CATEGORY_LABELS, SERVICE_LABELS } from "../constants";
import type { AnnotatedBusiness } from "../types";
import { NotListed, WebsiteLink } from "./business-contact";
import { DuplicateBadge, ScoreBadge, WebsiteStatusBadge } from "./lead-badges";

export interface ResultsGridProps {
  rows: readonly AnnotatedBusiness[];
  selectedIds: readonly string[];
  onToggle: (id: string) => void;
  onOpen: (row: AnnotatedBusiness) => void;
}

export function ResultsGrid({ rows, selectedIds, onToggle, onOpen }: ResultsGridProps) {
  const selected = new Set(selectedIds);
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Discovered businesses">
      {rows.map((row) => {
        const isSelected = selected.has(row.id);
        return (
          <li key={row.id}>
            <Card as="article" className={cn("flex h-full flex-col gap-3 p-4 transition-colors", isSelected && "border-primary ring-1 ring-primary")}>
              <div className="flex items-start gap-3">
                <Checkbox aria-label={`Select ${row.name}`} checked={isSelected} onChange={() => onToggle(row.id)} className="mt-1" />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-semibold" title={row.name}>
                    {row.name}
                  </h3>
                  <p className="text-xs text-muted-foreground">{CATEGORY_LABELS[row.category]}</p>
                </div>
                <ScoreBadge score={row.score} />
              </div>

              <dl className="grid gap-1.5 text-sm">
                <div className="flex items-center gap-2">
                  <dt className="sr-only">Location</dt>
                  <MapPin className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <dd className="truncate">
                    {row.location.city}, {row.location.state}
                  </dd>
                </div>
                <div className="flex items-center gap-2">
                  <dt className="sr-only">Public email</dt>
                  <Mail className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <dd className="truncate">{row.email ?? <NotListed />}</dd>
                </div>
                <div className="flex items-center gap-2">
                  <dt className="sr-only">Phone</dt>
                  <Phone className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <dd className="truncate tabular-nums">{row.phone ?? <NotListed />}</dd>
                </div>
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <dt className="sr-only">Website</dt>
                  <dd className="flex min-w-0 flex-wrap items-center gap-2">
                    {row.website && <WebsiteLink url={row.website} className="max-w-48 text-sm" />}
                    <WebsiteStatusBadge status={row.websiteStatus} hasWebsite={Boolean(row.website)} />
                  </dd>
                </div>
              </dl>

              <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-3">
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Recommended</p>
                  <p className="truncate text-sm font-medium">{SERVICE_LABELS[row.recommendedService]}</p>
                </div>
                <div className="flex items-center gap-2">
                  {row.duplicate && <DuplicateBadge duplicate={row.duplicate} />}
                  <Button variant="outline" size="xs" onClick={() => onOpen(row)} aria-label={`View details for ${row.name}`}>
                    Details
                  </Button>
                </div>
              </div>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
