import { appConfig } from "@/config";
import type { BaseEntity, ListParams, PaginatedResponse } from "@/types";

function compareValues(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (a === undefined || a === null) return 1;
  if (b === undefined || b === null) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

/** In-memory search / filter / sort / paginate, used by the mock layer. */
export function applyListParams<T extends BaseEntity>(
  items: T[],
  params: ListParams<T> = {},
): PaginatedResponse<T> {
  const {
    search,
    filters,
    sortBy = "createdAt",
    sortDirection = "desc",
    page = 1,
    pageSize = appConfig.pagination.defaultPageSize,
  } = params;

  let result = [...items];

  if (search?.trim()) {
    const term = search.trim().toLowerCase();
    result = result.filter((item) => JSON.stringify(item).toLowerCase().includes(term));
  }

  if (filters) {
    const entries = Object.entries(filters) as [keyof T & string, unknown][];
    result = result.filter((item) =>
      entries.every(([key, value]) => value === undefined || item[key] === value),
    );
  }

  const direction = sortDirection === "asc" ? 1 : -1;
  result.sort((a, b) => compareValues(a[sortBy], b[sortBy]) * direction);

  const safePageSize = Math.max(1, pageSize);
  const total = result.length;
  const totalPages = Math.max(1, Math.ceil(total / safePageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * safePageSize;

  return {
    items: result.slice(start, start + safePageSize),
    total,
    page: safePage,
    pageSize: safePageSize,
    totalPages,
  };
}
