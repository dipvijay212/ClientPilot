"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCheck, Download, History, LayoutGrid, Plus, Radar, Save, SearchX, Table2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { DataTableSort } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import { SimulatedBadge } from "@/components/ui/simulated-badge";
import { Tabs } from "@/components/ui/tabs";
import { appConfig } from "@/config";
import { cn, downloadFile, formatDate } from "@/lib/utils";
import { useLeadStore } from "@/store/leads.store";
import { useLeadSearch } from "../hooks/use-lead-search";
import { useSavedSearches } from "../hooks/use-saved-searches";
import { DEFAULT_FILTERS, leadFinderFiltersSchema } from "../schemas/lead-finder.schema";
import { annotateDuplicates, isEligible } from "../services/duplicates";
import { businessToLeadInput, buildResultsCsv, describeFilters } from "../services/lead-finder.service";
import { discoveryService } from "../services/overpass-discovery.service";
import { DEFAULT_SORT, SORT_PRESETS, sortResults } from "../services/sort-results";
import type { AnnotatedBusiness, LeadFinderFilters } from "../types";
import { BusinessDetailDrawer } from "./business-detail-drawer";
import { ManualLeadModal } from "./manual-lead-modal";
import { ResultsGrid } from "./results-grid";
import { ResultsTable } from "./results-table";
import { SaveSearchModal } from "./save-search-modal";
import { SearchesDrawer, type SearchesTab } from "./searches-drawer";
import { SearchFiltersForm } from "./search-filters-form";
import { SearchProgressPanel } from "./search-progress";

type ResultsView = "table" | "grid";

export function LeadFinderView() {
  const form = useForm<LeadFinderFilters>({ resolver: zodResolver(leadFinderFiltersSchema), defaultValues: DEFAULT_FILTERS });
  const searches = useSavedSearches();
  const search = useLeadSearch(searches.recordSearch);
  const startSearch = search.search;

  const leads = useLeadStore((state) => state.leads);
  const leadStatus = useLeadStore((state) => state.status);
  const loadLeads = useLeadStore((state) => state.load);
  const addLeads = useLeadStore((state) => state.addLeads);

  const [view, setView] = useState<ResultsView>("table");
  const [sort, setSort] = useState<DataTableSort | null>(DEFAULT_SORT);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(appConfig.pagination.defaultPageSize);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [saveSearchOpen, setSaveSearchOpen] = useState(false);
  const [searchesOpen, setSearchesOpen] = useState(false);
  const [searchesTab, setSearchesTab] = useState<SearchesTab>("saved");

  useEffect(() => {
    void loadLeads();
  }, [loadLeads]);

  const results = search.result?.results;
  const annotated = useMemo(() => annotateDuplicates(results ?? [], leads), [results, leads]);
  const sorted = useMemo(() => sortResults(annotated, sort), [annotated, sort]);
  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageRows = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const eligible = annotated.filter(isEligible);
  const savedCount = annotated.filter((row) => row.duplicate?.kind === "lead" && row.duplicate.sameRecord).length;
  const duplicateCount = annotated.length - eligible.length - savedCount;
  const selectedRows = annotated.filter((row) => selectedIds.includes(row.id));
  const detail = annotated.find((row) => row.id === detailId) ?? null;

  const runSearch = useCallback(
    (filters: LeadFinderFilters) => {
      setSelectedIds([]);
      setPage(1);
      void startSearch(filters);
    },
    [startSearch],
  );

  const applyFilters = (filters: LeadFinderFilters, run: boolean) => {
    const parsed = leadFinderFiltersSchema.safeParse(filters);
    if (!parsed.success) {
      toast.error("These filters are no longer valid. Adjust them and save again.");
      return;
    }
    form.reset(parsed.data);
    setSearchesOpen(false);
    if (run) runSearch(parsed.data);
    else toast.success("Filters loaded");
  };

  const openSearches = (tab: SearchesTab) => {
    setSearchesTab(tab);
    setSearchesOpen(true);
  };

  const openDetail = (row: AnnotatedBusiness) => {
    setDetailId(row.id);
    setDetailOpen(true);
  };

  const save = async (rows: readonly AnnotatedBusiness[], skipped = 0) => {
    if (rows.length === 0) {
      toast.info(skipped > 0 ? `Nothing to save: ${skipped} selected ${skipped === 1 ? "is a" : "are"} saved lead or possible duplicate.` : "Nothing to save.");
      return;
    }
    setSaving(true);
    const result = await addLeads(rows.map(businessToLeadInput));
    setSaving(false);
    if (!result.ok) {
      toast.error(result.error.message);
      return;
    }
    const { created, failed } = result.data;
    const notes = [skipped > 0 && `${skipped} duplicate${skipped === 1 ? "" : "s"} skipped`, failed > 0 && `${failed} failed`].filter(Boolean).join(", ");
    toast.success(`Saved ${created.length} lead${created.length === 1 ? "" : "s"}`, { description: notes || "They are now in All Leads." });
    const savedIds = new Set(rows.map((row) => row.id));
    setSelectedIds((ids) => ids.filter((id) => !savedIds.has(id)));
  };

  const saveSelected = () => {
    const rows = selectedRows.filter(isEligible);
    void save(rows, selectedRows.length - rows.length);
  };

  const saveAllEligible = () => void save(eligible);

  const saveOne = (business: AnnotatedBusiness, { allowDuplicate }: { allowDuplicate: boolean }) => {
    if (business.duplicate && !allowDuplicate) return;
    if (business.duplicate?.kind === "lead" && business.duplicate.sameRecord) return;
    void save([business]);
  };

  const exportCsv = () => {
    const rows = selectedRows.length > 0 ? sortResults(selectedRows, sort) : sorted;
    downloadFile(`lead-finder-${formatDate(new Date(), "yyyy-MM-dd-HHmm")}.csv`, buildResultsCsv(rows), "text/csv");
    toast.success(`Exported ${rows.length} ${rows.length === 1 ? "business" : "businesses"}`);
  };

  const togglePageSelection = () => {
    const ids = pageRows.map((row) => row.id);
    const allSelected = ids.every((id) => selectedIds.includes(id));
    setSelectedIds((current) => (allSelected ? current.filter((id) => !ids.includes(id)) : [...new Set([...current, ...ids])]));
  };

  const hasResults = search.result !== null;
  const pageAllSelected = pageRows.length > 0 && pageRows.every((row) => selectedIds.includes(row.id));
  const pageSomeSelected = pageRows.some((row) => selectedIds.includes(row.id));

  const pagination = (
    <Pagination
      page={currentPage}
      pageSize={pageSize}
      total={sorted.length}
      onPageChange={setPage}
      onPageSizeChange={(size) => {
        setPageSize(size);
        setPage(1);
      }}
    />
  );

  return (
    <>
      <PageHeader
        title="Lead Finder"
        description="Discover businesses that may need a new website, a redesign, SEO or custom management software."
        badge={discoveryService.simulated ? <SimulatedBadge label="Demo data" title="Searches return fictional businesses. No external API is called." /> : undefined}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => openSearches("history")}>
              <History className="size-4" aria-hidden="true" />
              Searches
            </Button>
            <Button size="sm" onClick={() => setManualOpen(true)}>
              <Plus className="size-4" aria-hidden="true" />
              Add lead manually
            </Button>
          </>
        }
      />

      <div className="flex flex-col gap-6">
        <SearchFiltersForm
          form={form}
          onSearch={runSearch}
          onReset={() => form.reset(DEFAULT_FILTERS)}
          onSaveFilters={() => void form.handleSubmit(() => setSaveSearchOpen(true))()}
          isRunning={search.isRunning}
        />

        {leadStatus === "error" && (
          <Alert tone="warning" title="Saved leads could not be loaded" action={<Button variant="outline" size="sm" onClick={() => void loadLeads(true)}>Retry</Button>}>
            Duplicate detection only compares results with each other until saved leads load.
          </Alert>
        )}

        {search.isRunning && search.progress && <SearchProgressPanel progress={search.progress} onCancel={search.cancel} />}

        {search.phase === "cancelled" && (
          <Alert tone="info" title="Search cancelled">
            {hasResults ? "Showing results from the previous search." : "No results were kept. Run the search again when you are ready."}
          </Alert>
        )}

        {search.phase === "failed" && search.error && (
          <Alert
            tone="danger"
            title="Search failed"
            action={
              search.filters && (
                <Button variant="outline" size="sm" onClick={() => search.filters && runSearch(search.filters)}>
                  Try again
                </Button>
              )
            }
          >
            {search.error.message}
          </Alert>
        )}

        {!hasResults && !search.isRunning && search.phase !== "failed" && (
          <EmptyState
            icon={Radar}
            title="Find businesses to reach out to"
            description="Pick a location and category, then search. Results are scored by how likely the business needs your services."
          />
        )}

        {hasResults && search.result && (
          <section aria-labelledby="lead-finder-results-title" aria-busy={search.isRunning || undefined} className={cn("flex flex-col gap-4 transition-opacity", search.isRunning && "pointer-events-none opacity-60")}>
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 id="lead-finder-results-title" className="text-lg font-semibold tracking-tight">
                    Results
                  </h2>
                  {discoveryService.simulated && <SimulatedBadge label="Fictional businesses" />}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {search.filters && `${describeFilters(search.filters)}. `}
                  {search.result.totalMatched} matched of {search.result.totalScanned} scanned
                  {search.result.totalMatched > search.result.results.length && `, showing the top ${search.result.results.length}`}
                  {` · ${eligible.length} eligible · ${savedCount} saved · ${duplicateCount} possible duplicate${duplicateCount === 1 ? "" : "s"}`}
                </p>
              </div>
              <Tabs
                label="Results view"
                variant="pills"
                value={view}
                onValueChange={(value) => setView(value === "grid" ? "grid" : "table")}
                items={[
                  { id: "table", label: "Table", icon: Table2 },
                  { id: "grid", label: "Grid", icon: LayoutGrid },
                ]}
              />
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
              <Select
                aria-label="Sort results"
                value={sort ? `${sort.columnId}:${sort.direction}` : ""}
                placeholder="Unsorted"
                onChange={(event) => {
                  const [columnId, direction] = event.target.value.split(":");
                  setSort(columnId && (direction === "asc" || direction === "desc") ? { columnId, direction } : null);
                  setPage(1);
                }}
                options={SORT_PRESETS.some((preset) => preset.value === `${sort?.columnId}:${sort?.direction}`) || !sort ? SORT_PRESETS : [...SORT_PRESETS, { value: `${sort.columnId}:${sort.direction}`, label: "Custom (column header)" }]}
                className="h-9"
                containerClassName="sm:w-48"
              />
              {view === "grid" && pageRows.length > 0 && (
                <Checkbox label="Select page" checked={pageAllSelected} indeterminate={pageSomeSelected && !pageAllSelected} onChange={togglePageSelection} className="px-1" />
              )}
              <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
                {selectedIds.length > 0 && (
                  <Button variant="ghost" size="sm" onClick={() => setSelectedIds([])} className="text-muted-foreground">
                    Clear selection
                  </Button>
                )}
                <Button variant="outline" size="sm" onClick={exportCsv} disabled={sorted.length === 0}>
                  <Download className="size-4" aria-hidden="true" />
                  {selectedRows.length > 0 ? `Export selected (${selectedRows.length})` : "Export CSV"}
                </Button>
                <Button variant="outline" size="sm" onClick={saveSelected} disabled={selectedRows.length === 0 || saving}>
                  <Save className="size-4" aria-hidden="true" />
                  Save selected{selectedRows.length > 0 && ` (${selectedRows.length})`}
                </Button>
                <Button size="sm" onClick={saveAllEligible} disabled={eligible.length === 0 || saving} loading={saving}>
                  {!saving && <CheckCheck className="size-4" aria-hidden="true" />}
                  Save all eligible ({eligible.length})
                </Button>
              </div>
            </div>

            {sorted.length === 0 ? (
              <EmptyState
                icon={SearchX}
                title="No businesses matched"
                description="Try a lower minimum score, a wider area (all cities or all states), or “Any” for website and contact filters."
              />
            ) : view === "table" ? (
              <ResultsTable
                rows={pageRows}
                sort={sort}
                onSortChange={(next) => {
                  setSort(next);
                  setPage(1);
                }}
                selectedIds={selectedIds}
                onSelectedIdsChange={setSelectedIds}
                onOpen={openDetail}
                footer={pagination}
              />
            ) : (
              <>
                <ResultsGrid
                  rows={pageRows}
                  selectedIds={selectedIds}
                  onToggle={(id) => setSelectedIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))}
                  onOpen={openDetail}
                />
                {pagination}
              </>
            )}

            <details className="rounded-lg border border-border bg-card text-sm">
              <summary className="cursor-pointer px-4 py-2.5 font-medium focus-visible:outline-2 focus-visible:outline-primary">
                Overpass query{discoveryService.simulated && " (shown for reference, not sent in demo mode)"}
              </summary>
              <pre className="scrollbar-thin overflow-x-auto border-t border-border bg-muted/40 px-4 py-3 font-mono text-xs">{search.result.query}</pre>
            </details>
          </section>
        )}
      </div>

      <BusinessDetailDrawer business={detail} open={detailOpen} onOpenChange={setDetailOpen} onSave={saveOne} saving={saving} simulated={discoveryService.simulated} />
      <ManualLeadModal open={manualOpen} onOpenChange={setManualOpen} />
      <SaveSearchModal
        open={saveSearchOpen}
        onOpenChange={setSaveSearchOpen}
        summary={describeFilters(form.getValues())}
        onSave={(name) => searches.saveSearch(name, form.getValues())}
      />
      <SearchesDrawer
        open={searchesOpen}
        onOpenChange={setSearchesOpen}
        tab={searchesTab}
        onTabChange={setSearchesTab}
        saved={searches.saved}
        history={searches.history}
        onApply={applyFilters}
        onDeleteSaved={(id) => void searches.deleteSaved(id)}
        onDeleteHistory={(id) => void searches.deleteHistoryEntry(id)}
        onClearHistory={searches.clearHistory}
        canRun={!search.isRunning}
      />
    </>
  );
}
