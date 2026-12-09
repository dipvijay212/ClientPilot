"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { appConfig } from "@/config";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Select } from "./select";

type PageToken = number | "ellipsis-start" | "ellipsis-end";

/** Page numbers with ellipses, e.g. [1, "ellipsis-start", 4, 5, 6, "ellipsis-end", 12]. */
export function getPageRange(current: number, total: number): PageToken[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const start = Math.max(2, Math.min(current - 1, total - 4));
  const end = Math.min(total - 1, Math.max(current + 1, 5));
  const pages: PageToken[] = [1];
  if (start > 2) pages.push("ellipsis-start");
  for (let page = start; page <= end; page += 1) pages.push(page);
  if (end < total - 1) pages.push("ellipsis-end");
  pages.push(total);
  return pages;
}

export interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  pageSizeOptions?: readonly number[];
  className?: string;
}

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = appConfig.pagination.pageSizeOptions,
  className,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className={cn("flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between", className)}>
      <p className="text-muted-foreground" aria-live="polite">
        Showing <span className="font-medium text-foreground tabular-nums">{from}</span>–
        <span className="font-medium text-foreground tabular-nums">{to}</span> of{" "}
        <span className="font-medium text-foreground tabular-nums">{total}</span>
      </p>

      <div className="flex items-center gap-3">
        {onPageSizeChange && (
          <Select
            aria-label="Rows per page"
            value={String(pageSize)}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            options={pageSizeOptions.map((size) => ({ value: String(size), label: `${size} / page` }))}
            className="h-8 text-xs"
            containerClassName="w-28"
          />
        )}

        <nav aria-label="Pagination" className="flex items-center gap-1">
          <Button variant="outline" size="icon-sm" onClick={() => onPageChange(page - 1)} disabled={page <= 1} aria-label="Previous page">
            <ChevronLeft className="size-4" aria-hidden="true" />
          </Button>

          <ul className="hidden items-center gap-1 sm:flex">
            {getPageRange(page, totalPages).map((token) =>
              typeof token === "number" ? (
                <li key={token}>
                  <Button
                    variant={token === page ? "primary" : "ghost"}
                    size="icon-sm"
                    onClick={() => onPageChange(token)}
                    aria-current={token === page ? "page" : undefined}
                    aria-label={`Page ${token}`}
                    className="tabular-nums"
                  >
                    {token}
                  </Button>
                </li>
              ) : (
                <li key={token} aria-hidden="true" className="px-1 text-muted-foreground">
                  …
                </li>
              ),
            )}
          </ul>
          <span className="px-2 text-muted-foreground tabular-nums sm:hidden">
            {page} / {totalPages}
          </span>

          <Button variant="outline" size="icon-sm" onClick={() => onPageChange(page + 1)} disabled={page >= totalPages} aria-label="Next page">
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
        </nav>
      </div>
    </div>
  );
}
