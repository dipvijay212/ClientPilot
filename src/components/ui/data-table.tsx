"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, SearchX } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { SortDirection } from "@/types";
import { Checkbox } from "./checkbox";
import { EmptyState } from "./empty-state";
import { Skeleton } from "./skeleton";

type SortPrimitive = string | number | Date | null | undefined;

export interface DataTableColumn<T> {
  id: string;
  header: ReactNode;
  cell: (row: T, index: number) => ReactNode;
  /** Provide to make the column sortable. */
  sortValue?: (row: T) => SortPrimitive;
  align?: "left" | "center" | "right";
  /** Hide the column below a breakpoint to keep mobile tables readable. */
  hideBelow?: "sm" | "md" | "lg";
  className?: string;
  headerClassName?: string;
}

export interface DataTableSort {
  columnId: string;
  direction: SortDirection;
}

export interface DataTableProps<T> {
  columns: readonly DataTableColumn<T>[];
  data: readonly T[];
  getRowId: (row: T) => string;
  /** Accessible table caption (visually hidden). */
  caption: string;
  loading?: boolean;
  skeletonRows?: number;
  emptyState?: ReactNode;
  onRowClick?: (row: T) => void;
  /** Controlled sort. Omit for built-in client-side sorting. */
  sort?: DataTableSort | null;
  onSortChange?: (sort: DataTableSort | null) => void;
  /** Data is already sorted (e.g. by the server); only report sort changes. */
  manualSorting?: boolean;
  selectable?: boolean;
  selectedIds?: readonly string[];
  onSelectedIdsChange?: (ids: string[]) => void;
  /** Rendered under the table, e.g. <Pagination />. */
  footer?: ReactNode;
  /** "bare" drops the outer border/shadow when the table sits inside a Card. */
  variant?: "card" | "bare";
  className?: string;
}

const hideClasses = { sm: "hidden sm:table-cell", md: "hidden md:table-cell", lg: "hidden lg:table-cell" } as const;
const alignClasses = { left: "text-left", center: "text-center", right: "text-right" } as const;

function compare(a: SortPrimitive, b: SortPrimitive): number {
  if (a === b) return 0;
  if (a === null || a === undefined) return 1;
  if (b === null || b === undefined) return -1;
  const left = a instanceof Date ? a.getTime() : a;
  const right = b instanceof Date ? b.getTime() : b;
  if (typeof left === "number" && typeof right === "number") return left - right;
  return String(left).localeCompare(String(right), undefined, { numeric: true, sensitivity: "base" });
}

function nextSort(current: DataTableSort | null, columnId: string): DataTableSort | null {
  if (current?.columnId !== columnId) return { columnId, direction: "asc" };
  if (current.direction === "asc") return { columnId, direction: "desc" };
  return null;
}

export function DataTable<T>({
  columns,
  data,
  getRowId,
  caption,
  loading,
  skeletonRows = 5,
  emptyState,
  onRowClick,
  sort: controlledSort,
  onSortChange,
  manualSorting,
  selectable,
  selectedIds = [],
  onSelectedIdsChange,
  footer,
  variant = "card",
  className,
}: DataTableProps<T>) {
  const [internalSort, setInternalSort] = useState<DataTableSort | null>(null);
  const sort = controlledSort === undefined ? internalSort : controlledSort;

  const rows = useMemo(() => {
    if (manualSorting || !sort) return data;
    const column = columns.find((entry) => entry.id === sort.columnId);
    const getValue = column?.sortValue;
    if (!getValue) return data;
    const direction = sort.direction === "asc" ? 1 : -1;
    return [...data].sort((a, b) => compare(getValue(a), getValue(b)) * direction);
  }, [columns, data, manualSorting, sort]);

  const setSort = (columnId: string) => {
    const next = nextSort(sort, columnId);
    if (controlledSort === undefined) setInternalSort(next);
    onSortChange?.(next);
  };

  const selected = new Set(selectedIds);
  const rowIds = rows.map(getRowId);
  const selectedOnPage = rowIds.filter((id) => selected.has(id)).length;
  const allSelected = rowIds.length > 0 && selectedOnPage === rowIds.length;

  const toggleAll = () => {
    const next = new Set(selected);
    rowIds.forEach((id) => (allSelected ? next.delete(id) : next.add(id)));
    onSelectedIdsChange?.([...next]);
  };

  const toggleRow = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onSelectedIdsChange?.([...next]);
  };

  const columnCount = columns.length + (selectable ? 1 : 0);

  return (
    <div className={cn(variant === "card" && "overflow-hidden rounded-xl border border-border bg-card shadow-card", className)}>
      <div className="scrollbar-thin overflow-x-auto">
        <table className="w-full min-w-full border-collapse text-sm" aria-busy={loading || undefined}>
          <caption className="sr-only">{caption}</caption>
          <thead className="border-b border-border bg-muted/50">
            <tr>
              {selectable && (
                <th scope="col" className="w-10 px-4 py-3">
                  <Checkbox
                    aria-label="Select all rows"
                    checked={allSelected}
                    indeterminate={selectedOnPage > 0 && !allSelected}
                    onChange={toggleAll}
                    disabled={loading || rows.length === 0}
                  />
                </th>
              )}
              {columns.map((column) => {
                const sorted = sort?.columnId === column.id ? sort.direction : null;
                const SortIcon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ArrowUpDown;
                return (
                  <th
                    key={column.id}
                    scope="col"
                    aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined}
                    className={cn(
                      "px-4 py-3 text-xs font-medium tracking-wide whitespace-nowrap text-muted-foreground uppercase",
                      alignClasses[column.align ?? "left"],
                      column.hideBelow && hideClasses[column.hideBelow],
                      column.headerClassName,
                    )}
                  >
                    {column.sortValue ? (
                      <button
                        type="button"
                        onClick={() => setSort(column.id)}
                        className={cn(
                          "-mx-1 inline-flex items-center gap-1 rounded px-1 uppercase hover:text-foreground",
                          "focus-visible:outline-2 focus-visible:outline-primary",
                          sorted && "text-foreground",
                        )}
                      >
                        {column.header}
                        <SortIcon className={cn("size-3.5", !sorted && "opacity-50")} aria-hidden="true" />
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading ? (
              Array.from({ length: skeletonRows }, (_, rowIndex) => (
                <tr key={`skeleton-${rowIndex}`}>
                  {selectable && (
                    <td className="px-4 py-3.5">
                      <Skeleton className="size-4" />
                    </td>
                  )}
                  {columns.map((column) => (
                    <td key={column.id} className={cn("px-4 py-3.5", column.hideBelow && hideClasses[column.hideBelow])}>
                      <Skeleton className="h-4 w-full max-w-40" />
                    </td>
                  ))}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={columnCount}>
                  {emptyState ?? (
                    <EmptyState variant="plain" icon={SearchX} title="No results" description="Try adjusting your search or filters." />
                  )}
                </td>
              </tr>
            ) : (
              rows.map((row, index) => {
                const id = getRowId(row);
                const isSelected = selected.has(id);
                return (
                  <tr
                    key={id}
                    aria-selected={selectable ? isSelected : undefined}
                    tabIndex={onRowClick ? 0 : undefined}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    onKeyDown={
                      onRowClick
                        ? (event) => {
                            if (event.key === "Enter" && event.target === event.currentTarget) onRowClick(row);
                          }
                        : undefined
                    }
                    className={cn(
                      "transition-colors",
                      onRowClick && "cursor-pointer hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none",
                      isSelected && "bg-accent/50",
                    )}
                  >
                    {selectable && (
                      <td className="px-4 py-3" onClick={(event) => event.stopPropagation()}>
                        <Checkbox aria-label={`Select row ${index + 1}`} checked={isSelected} onChange={() => toggleRow(id)} />
                      </td>
                    )}
                    {columns.map((column) => (
                      <td
                        key={column.id}
                        className={cn(
                          "px-4 py-3 text-foreground",
                          alignClasses[column.align ?? "left"],
                          column.hideBelow && hideClasses[column.hideBelow],
                          column.className,
                        )}
                      >
                        {column.cell(row, index)}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {footer && <div className="border-t border-border px-4 py-3">{footer}</div>}
    </div>
  );
}
