"use client";

import { Download, Eye, MoreHorizontal, Pencil, Plus, SlidersHorizontal, Trash2, Upload, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable, type DataTableColumn, type DataTableSort } from "@/components/ui/data-table";
import { Dropdown } from "@/components/ui/dropdown";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterBar } from "@/components/ui/filter-bar";
import { FormField } from "@/components/ui/form-field";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import { appConfig, CONTACT_ELIGIBILITY_LABELS, LEAD_SOURCE_LABELS, LEAD_STATUS_LABELS, PRIORITY_LABELS } from "@/config";
import { useNow } from "@/hooks";
import { cn, downloadFile, formatCurrency, formatDate, formatRelative } from "@/lib/utils";
import { useLeadStore } from "@/store/leads.store";
import type { Lead, LeadStatus } from "@/types";
import { CONTACT_ELIGIBILITIES, LEAD_STATUSES, PRIORITIES } from "../constants";
import { buildLeadsCsv } from "../services/lead-csv";
import { applyLeadFilters, countActiveFilters, DEFAULT_LEAD_FILTERS, LEAD_SORT_VALUES, sortLeads, type LeadFilters } from "../services/lead-filters";
import { BulkActionsBar } from "./bulk-actions-bar";
import { ImportLeadsModal } from "./import-leads-modal";
import { EligibilityBadge, LeadStatusBadge, PriorityBadge, ScoreValue } from "./lead-badges";
import { LeadFormModal } from "./lead-form-modal";

const uniqueSorted = (values: (string | undefined)[]) => [...new Set(values.filter((value): value is string => Boolean(value)))].sort((a, b) => a.localeCompare(b));
const toOptions = (values: readonly string[]) => values.map((value) => ({ value, label: value }));

export function LeadsView() {
  const router = useRouter();
  const leads = useLeadStore((state) => state.leads);
  const status = useLeadStore((state) => state.status);
  const error = useLeadStore((state) => state.error);
  const load = useLeadStore((state) => state.load);
  const updateLeads = useLeadStore((state) => state.updateLeads);
  const removeLeads = useLeadStore((state) => state.removeLeads);

  const [filters, setFilters] = useState<LeadFilters>(DEFAULT_LEAD_FILTERS);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [sort, setSort] = useState<DataTableSort | null>({ columnId: "created", direction: "desc" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(appConfig.pagination.defaultPageSize);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Lead | undefined>(undefined);
  const [importOpen, setImportOpen] = useState(false);
  const [deleteIds, setDeleteIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const now = useNow();

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => sortLeads(applyLeadFilters(leads, filters, new Date(now)), sort), [leads, filters, sort, now]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const selectedLeads = leads.filter((lead) => selectedIds.includes(lead.id));
  const activeCount = countActiveFilters(filters);

  const industries = useMemo(() => uniqueSorted(leads.map((lead) => lead.industry)), [leads]);
  const cities = useMemo(() => uniqueSorted(leads.map((lead) => lead.address?.city)), [leads]);
  const tags = useMemo(() => uniqueSorted(leads.flatMap((lead) => lead.tags)), [leads]);

  const setFilter = <K extends keyof LeadFilters>(key: K, value: LeadFilters[K]) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  const openAdd = () => {
    setEditing(undefined);
    setFormOpen(true);
  };
  const openEdit = (lead: Lead) => {
    setEditing(lead);
    setFormOpen(true);
  };

  const exportCsv = (rows: readonly Lead[]) => {
    downloadFile(`leads-${formatDate(new Date(), "yyyy-MM-dd")}.csv`, buildLeadsCsv(rows), "text/csv");
    toast.success(`Exported ${rows.length} lead${rows.length === 1 ? "" : "s"}`);
  };

  const bulkStatus = async (next: LeadStatus) => {
    setBusy(true);
    const result = await updateLeads(selectedIds.map((id) => ({ id, input: { status: next } })));
    setBusy(false);
    if (!result.ok) return void toast.error(result.error.message);
    toast.success(`Updated ${result.data.succeeded.length} lead${result.data.succeeded.length === 1 ? "" : "s"} to ${LEAD_STATUS_LABELS[next]}`, {
      description: next === "do_not_contact" ? "Outreach is now disabled and follow-ups were cleared." : result.data.failed > 0 ? `${result.data.failed} failed` : undefined,
    });
  };

  const bulkTag = async (tag: string, mode: "add" | "remove") => {
    const key = tag.toLowerCase();
    const updates = selectedLeads.flatMap((lead) => {
      const has = lead.tags.some((item) => item.toLowerCase() === key);
      if (mode === "add" && (has || lead.tags.length >= 10)) return [];
      if (mode === "remove" && !has) return [];
      return [{ id: lead.id, input: { tags: mode === "add" ? [...lead.tags, tag] : lead.tags.filter((item) => item.toLowerCase() !== key) } }];
    });
    if (updates.length === 0) return void toast.info(mode === "add" ? "Every selected lead already has this tag (or 10 tags)." : "No selected lead has this tag.");
    setBusy(true);
    const result = await updateLeads(updates);
    setBusy(false);
    if (!result.ok) return void toast.error(result.error.message);
    toast.success(`${mode === "add" ? "Tagged" : "Removed tag from"} ${result.data.succeeded.length} lead${result.data.succeeded.length === 1 ? "" : "s"}`);
  };

  const confirmDelete = async () => {
    const result = await removeLeads(deleteIds);
    if (!result.ok) return void toast.error(result.error.message);
    const removed = new Set(result.data.succeeded.map((item) => item.id));
    setSelectedIds((ids) => ids.filter((id) => !removed.has(id)));
    toast.success(`Deleted ${removed.size} lead${removed.size === 1 ? "" : "s"}`);
  };

  const columns: DataTableColumn<Lead>[] = [
    {
      id: "company",
      header: "Business",
      sortValue: LEAD_SORT_VALUES.company,
      cell: (lead) => (
        <div className="min-w-40">
          <p className="font-medium">{lead.company}</p>
          <p className="text-xs text-muted-foreground">{[lead.name, lead.industry].filter(Boolean).join(" · ") || "No contact person"}</p>
        </div>
      ),
    },
    { id: "status", header: "Status", sortValue: LEAD_SORT_VALUES.status, cell: (lead) => <LeadStatusBadge status={lead.status} /> },
    { id: "score", header: "Score", sortValue: LEAD_SORT_VALUES.score, cell: (lead) => <ScoreValue score={lead.score} /> },
    { id: "priority", header: "Priority", hideBelow: "sm", sortValue: LEAD_SORT_VALUES.priority, cell: (lead) => <PriorityBadge priority={lead.priority} /> },
    {
      id: "contact",
      header: "Contact",
      hideBelow: "lg",
      cell: (lead) => (
        <div className="flex items-center gap-2">
          <EligibilityBadge eligibility={lead.contactEligibility} compact />
          <span className="max-w-44 truncate text-xs text-muted-foreground">{lead.contact.email ?? lead.contact.phone ?? "No contact details"}</span>
        </div>
      ),
    },
    { id: "city", header: "City", hideBelow: "md", cell: (lead) => <span className="whitespace-nowrap">{lead.address?.city ?? "—"}</span> },
    { id: "source", header: "Source", hideBelow: "lg", cell: (lead) => <span className="whitespace-nowrap text-muted-foreground">{LEAD_SOURCE_LABELS[lead.source]}</span> },
    { id: "value", header: "Value", hideBelow: "md", align: "right", sortValue: LEAD_SORT_VALUES.value, cell: (lead) => <span className="tabular-nums">{formatCurrency(lead.estimatedValue)}</span> },
    {
      id: "followUp",
      header: "Follow-up",
      hideBelow: "md",
      sortValue: LEAD_SORT_VALUES.followUp,
      cell: (lead) =>
        lead.nextFollowUpAt ? (
          <time dateTime={lead.nextFollowUpAt} className={cn("whitespace-nowrap", Date.parse(lead.nextFollowUpAt) < now ? "font-medium text-danger" : "text-muted-foreground")}>
            {formatRelative(lead.nextFollowUpAt)}
          </time>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      id: "created",
      header: "Created",
      hideBelow: "lg",
      sortValue: LEAD_SORT_VALUES.created,
      cell: (lead) => (
        <time dateTime={lead.createdAt} className="whitespace-nowrap text-muted-foreground">
          {formatDate(lead.createdAt)}
        </time>
      ),
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      align: "right",
      cell: (lead) => (
        <span onClick={(event) => event.stopPropagation()} onKeyDown={(event) => event.stopPropagation()} role="presentation">
          <Dropdown
            triggerLabel={`Actions for ${lead.company}`}
            trigger={<MoreHorizontal className="size-4" aria-hidden="true" />}
            triggerClassName="inline-flex size-8 items-center justify-center rounded-md hover:bg-muted"
            items={[
              { type: "item", id: "view", label: "View details", icon: Eye, href: `/leads/${lead.id}` },
              { type: "item", id: "edit", label: "Edit", icon: Pencil, onSelect: () => openEdit(lead) },
              { type: "separator", id: "sep" },
              { type: "item", id: "delete", label: "Delete", icon: Trash2, danger: true, onSelect: () => setDeleteIds([lead.id]) },
            ]}
          />
        </span>
      ),
    },
  ];

  const isLoading = status === "idle" || status === "loading";

  return (
    <>
      <PageHeader
        title="All Leads"
        description="Capture, score and qualify prospects."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setImportOpen(true)}>
              <Upload className="size-4" aria-hidden="true" />
              Import CSV
            </Button>
            <Button variant="outline" size="sm" onClick={() => exportCsv(filtered)} disabled={filtered.length === 0}>
              <Download className="size-4" aria-hidden="true" />
              Export CSV
            </Button>
            <Button size="sm" onClick={openAdd}>
              <Plus className="size-4" aria-hidden="true" />
              Add lead
            </Button>
          </>
        }
      />

      <div className="flex flex-col gap-4">
        <FilterBar
          searchValue={filters.search}
          onSearchChange={(value) => setFilter("search", value)}
          searchLabel="Search leads"
          activeFilterCount={activeCount}
          onClear={() => {
            setFilters(DEFAULT_LEAD_FILTERS);
            setPage(1);
          }}
          actions={
            <Button variant={showAdvanced ? "secondary" : "outline"} size="sm" onClick={() => setShowAdvanced((value) => !value)} aria-expanded={showAdvanced} aria-controls="lead-advanced-filters">
              <SlidersHorizontal className="size-4" aria-hidden="true" />
              More filters
            </Button>
          }
        >
          <Select
            aria-label="Status"
            value={filters.status}
            onChange={(event) => setFilter("status", (["all", "open", "closed", ...LEAD_STATUSES] as const).find((value) => value === event.target.value) ?? "all")}
            options={[{ value: "all", label: "All statuses" }, { value: "open", label: "Open leads" }, { value: "closed", label: "Closed leads" }, ...LEAD_STATUSES.map((value) => ({ value, label: LEAD_STATUS_LABELS[value] }))]}
            className="h-9"
            containerClassName="w-44"
          />
          <Select
            aria-label="Priority"
            value={filters.priority}
            onChange={(event) => setFilter("priority", PRIORITIES.find((value) => value === event.target.value) ?? "all")}
            options={[{ value: "all", label: "Any priority" }, ...PRIORITIES.map((value) => ({ value, label: PRIORITY_LABELS[value] }))]}
            className="h-9"
            containerClassName="w-36"
          />
          <Select
            aria-label="Contact eligibility"
            value={filters.eligibility}
            onChange={(event) => setFilter("eligibility", CONTACT_ELIGIBILITIES.find((value) => value === event.target.value) ?? "all")}
            options={[{ value: "all", label: "Any eligibility" }, ...CONTACT_ELIGIBILITIES.map((value) => ({ value, label: CONTACT_ELIGIBILITY_LABELS[value] }))]}
            className="h-9"
            containerClassName="w-40"
          />
        </FilterBar>

        {showAdvanced && (
          <div id="lead-advanced-filters" className="grid gap-4 rounded-xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">
            <FormField id="flt-source" label="Lead source">
              <Select
                id="flt-source"
                value={filters.source}
                onChange={(event) => setFilter("source", (Object.keys(LEAD_SOURCE_LABELS) as (keyof typeof LEAD_SOURCE_LABELS)[]).find((value) => value === event.target.value) ?? "all")}
                options={[{ value: "all", label: "Any source" }, ...Object.entries(LEAD_SOURCE_LABELS).map(([value, label]) => ({ value, label }))]}
              />
            </FormField>
            <FormField id="flt-industry" label="Industry">
              <Select id="flt-industry" value={filters.industry} onChange={(event) => setFilter("industry", event.target.value)} placeholder="Any industry" options={toOptions(industries)} />
            </FormField>
            <FormField id="flt-city" label="City">
              <Select id="flt-city" value={filters.city} onChange={(event) => setFilter("city", event.target.value)} placeholder="Any city" options={toOptions(cities)} />
            </FormField>
            <FormField id="flt-tag" label="Tag">
              <Select id="flt-tag" value={filters.tag} onChange={(event) => setFilter("tag", event.target.value)} placeholder="Any tag" options={toOptions(tags)} />
            </FormField>
            <FormField id="flt-score" label="Lead score">
              <Select
                id="flt-score"
                value={filters.score}
                onChange={(event) => setFilter("score", (["all", "80", "60", "40", "below40"] as const).find((value) => value === event.target.value) ?? "all")}
                options={[
                  { value: "all", label: "Any score" },
                  { value: "80", label: "80 and above" },
                  { value: "60", label: "60 and above" },
                  { value: "40", label: "40 and above" },
                  { value: "below40", label: "Below 40" },
                ]}
              />
            </FormField>
            <FormField id="flt-follow" label="Next follow-up">
              <Select
                id="flt-follow"
                value={filters.followUp}
                onChange={(event) => setFilter("followUp", (["all", "overdue", "week", "none"] as const).find((value) => value === event.target.value) ?? "all")}
                options={[
                  { value: "all", label: "Any" },
                  { value: "overdue", label: "Overdue" },
                  { value: "week", label: "Due in the next 7 days" },
                  { value: "none", label: "None scheduled" },
                ]}
              />
            </FormField>
            <FormField id="flt-created" label="Created">
              <Select
                id="flt-created"
                value={filters.created}
                onChange={(event) => setFilter("created", (["all", "7", "30", "90"] as const).find((value) => value === event.target.value) ?? "all")}
                options={[
                  { value: "all", label: "Any time" },
                  { value: "7", label: "Last 7 days" },
                  { value: "30", label: "Last 30 days" },
                  { value: "90", label: "Last 90 days" },
                ]}
              />
            </FormField>
          </div>
        )}

        {status === "error" && error && (
          <Alert tone="danger" title="Leads could not be loaded" action={<Button variant="outline" size="sm" onClick={() => void load(true)}>Try again</Button>}>
            {error.message}
          </Alert>
        )}

        {selectedIds.length > 0 && (
          <BulkActionsBar
            count={selectedIds.length}
            busy={busy}
            onStatus={(next) => void bulkStatus(next)}
            onTag={(tag, mode) => void bulkTag(tag, mode)}
            onDelete={() => setDeleteIds(selectedIds)}
            onExport={() => exportCsv(sortLeads(selectedLeads, sort))}
            onClear={() => setSelectedIds([])}
          />
        )}

        {!isLoading && leads.length === 0 && status !== "error" ? (
          <EmptyState
            icon={Users}
            title="No leads yet"
            description="Add a lead, import a CSV, or find businesses with Lead Finder."
            action={
              <Button size="sm" onClick={openAdd}>
                <Plus className="size-4" aria-hidden="true" />
                Add lead
              </Button>
            }
          />
        ) : (
          <DataTable
            caption="Leads"
            columns={columns}
            data={pageRows}
            getRowId={(lead) => lead.id}
            loading={isLoading}
            sort={sort}
            onSortChange={(next) => {
              setSort(next);
              setPage(1);
            }}
            manualSorting
            selectable
            selectedIds={selectedIds}
            onSelectedIdsChange={setSelectedIds}
            onRowClick={(lead) => router.push(`/leads/${lead.id}`)}
            footer={
              <Pagination
                page={currentPage}
                pageSize={pageSize}
                total={filtered.length}
                onPageChange={setPage}
                onPageSizeChange={(size) => {
                  setPageSize(size);
                  setPage(1);
                }}
              />
            }
          />
        )}
      </div>

      <LeadFormModal key={editing?.id ?? "new"} open={formOpen} onOpenChange={setFormOpen} lead={editing} />
      <ImportLeadsModal open={importOpen} onOpenChange={setImportOpen} />
      <ConfirmDialog
        open={deleteIds.length > 0}
        onOpenChange={(open) => !open && setDeleteIds([])}
        title={deleteIds.length === 1 ? `Delete ${leads.find((lead) => lead.id === deleteIds[0])?.company ?? "this lead"}?` : `Delete ${deleteIds.length} leads?`}
        description="This removes the lead permanently. Its activity history, proposals and audits are kept for your records."
        confirmLabel="Delete"
        onConfirm={confirmDelete}
      />
    </>
  );
}
