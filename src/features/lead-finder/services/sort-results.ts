import type { DataTableSort } from "@/components/ui/data-table";
import { CATEGORY_LABELS, SERVICE_LABELS } from "../constants";
import type { AnnotatedBusiness } from "../types";

type SortValue = string | number;

export const RESULT_SORT_VALUES: Record<string, (row: AnnotatedBusiness) => SortValue> = {
  name: (row) => row.name,
  category: (row) => CATEGORY_LABELS[row.category],
  location: (row) => `${row.location.city} ${row.location.state}`,
  website: (row) => (row.website ? { verified: 0, unverified: 1, unreachable: 2 }[row.websiteStatus] : 3),
  score: (row) => row.score,
  service: (row) => SERVICE_LABELS[row.recommendedService],
  discovered: (row) => row.discoveredAt,
};

export const SORT_PRESETS = [
  { value: "score:desc", label: "Highest score" },
  { value: "score:asc", label: "Lowest score" },
  { value: "name:asc", label: "Name A–Z" },
  { value: "name:desc", label: "Name Z–A" },
  { value: "location:asc", label: "Location" },
  { value: "category:asc", label: "Category" },
  { value: "discovered:desc", label: "Newest discovered" },
] as const;

export const DEFAULT_SORT: DataTableSort = { columnId: "score", direction: "desc" };

export function sortResults(rows: readonly AnnotatedBusiness[], sort: DataTableSort | null): AnnotatedBusiness[] {
  const getValue = sort ? RESULT_SORT_VALUES[sort.columnId] : undefined;
  if (!sort || !getValue) return [...rows];
  const direction = sort.direction === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const left = getValue(a);
    const right = getValue(b);
    const result =
      typeof left === "number" && typeof right === "number"
        ? left - right
        : String(left).localeCompare(String(right), undefined, { numeric: true, sensitivity: "base" });
    return result * direction || a.name.localeCompare(b.name);
  });
}
