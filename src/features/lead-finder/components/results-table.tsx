"use client";

import type { ReactNode } from "react";
import { DataTable, type DataTableColumn, type DataTableSort } from "@/components/ui/data-table";
import { formatDate } from "@/lib/utils";
import { CATEGORY_LABELS, PROVIDER_LABELS, SERVICE_LABELS } from "../constants";
import { RESULT_SORT_VALUES } from "../services/sort-results";
import type { AnnotatedBusiness } from "../types";
import { NotListed, WebsiteLink } from "./business-contact";
import { DuplicateBadge, ScoreMeter, WebsiteStatusBadge } from "./lead-badges";

export interface ResultsTableProps {
  rows: readonly AnnotatedBusiness[];
  sort: DataTableSort | null;
  onSortChange: (sort: DataTableSort | null) => void;
  selectedIds: readonly string[];
  onSelectedIdsChange: (ids: string[]) => void;
  onOpen: (row: AnnotatedBusiness) => void;
  footer?: ReactNode;
}

const columns: DataTableColumn<AnnotatedBusiness>[] = [
  {
    id: "name",
    header: "Business",
    sortValue: RESULT_SORT_VALUES.name,
    cell: (row) => (
      <div className="min-w-44">
        <p className="font-medium">{row.name}</p>
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          {row.duplicate ? <DuplicateBadge duplicate={row.duplicate} /> : <span className="text-xs text-muted-foreground">{row.location.street}</span>}
        </div>
      </div>
    ),
  },
  { id: "category", header: "Category", hideBelow: "lg", sortValue: RESULT_SORT_VALUES.category, cell: (row) => <span className="whitespace-nowrap">{CATEGORY_LABELS[row.category]}</span> },
  {
    id: "location",
    header: "Location",
    sortValue: RESULT_SORT_VALUES.location,
    cell: (row) => (
      <div className="whitespace-nowrap">
        <p>{row.location.city}</p>
        <p className="text-xs text-muted-foreground">
          {row.location.state}, {row.location.country}
        </p>
      </div>
    ),
  },
  {
    id: "website",
    header: "Website",
    sortValue: RESULT_SORT_VALUES.website,
    cell: (row) => (
      <div className="flex max-w-52 flex-col items-start gap-1">
        {row.website ? <WebsiteLink url={row.website} className="text-sm" /> : null}
        <WebsiteStatusBadge status={row.websiteStatus} hasWebsite={Boolean(row.website)} />
      </div>
    ),
  },
  { id: "email", header: "Public email", hideBelow: "md", cell: (row) => (row.email ? <span className="whitespace-nowrap">{row.email}</span> : <NotListed />) },
  { id: "phone", header: "Phone", hideBelow: "md", cell: (row) => (row.phone ? <span className="whitespace-nowrap tabular-nums">{row.phone}</span> : <NotListed />) },
  { id: "score", header: "Score", sortValue: RESULT_SORT_VALUES.score, cell: (row) => <ScoreMeter score={row.score} /> },
  { id: "service", header: "Recommended", hideBelow: "sm", sortValue: RESULT_SORT_VALUES.service, cell: (row) => <span className="whitespace-nowrap">{SERVICE_LABELS[row.recommendedService]}</span> },
  { id: "source", header: "Source", hideBelow: "lg", cell: (row) => <span className="whitespace-nowrap text-muted-foreground">{PROVIDER_LABELS[row.provider]}</span> },
  {
    id: "discovered",
    header: "Discovered",
    hideBelow: "lg",
    sortValue: RESULT_SORT_VALUES.discovered,
    cell: (row) => (
      <time dateTime={row.discoveredAt} className="whitespace-nowrap text-muted-foreground">
        {formatDate(row.discoveredAt)}
      </time>
    ),
  },
];

export function ResultsTable({ rows, sort, onSortChange, selectedIds, onSelectedIdsChange, onOpen, footer }: ResultsTableProps) {
  return (
    <DataTable
      caption="Discovered businesses"
      columns={columns}
      data={rows}
      getRowId={(row) => row.id}
      sort={sort}
      onSortChange={onSortChange}
      manualSorting
      selectable
      selectedIds={selectedIds}
      onSelectedIdsChange={onSelectedIdsChange}
      onRowClick={onOpen}
      footer={footer}
    />
  );
}
