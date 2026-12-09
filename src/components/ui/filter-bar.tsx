"use client";

import { FilterX } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { SearchInput } from "./search-input";

export interface FilterBarProps {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchLabel?: string;
  /** Filter controls (Select, Tabs, Toggle…). */
  children?: ReactNode;
  /** Right-aligned actions (export, view switcher…). */
  actions?: ReactNode;
  /** Number of active filters, excluding search. Shows "Clear" when > 0 or search is set. */
  activeFilterCount?: number;
  onClear?: () => void;
  className?: string;
}

export function FilterBar({
  searchValue,
  onSearchChange,
  searchLabel = "Search",
  children,
  actions,
  activeFilterCount = 0,
  onClear,
  className,
}: FilterBarProps) {
  const canClear = Boolean(onClear) && (activeFilterCount > 0 || Boolean(searchValue));

  return (
    <div role="search" aria-label="Filters" className={cn("flex flex-col gap-3 lg:flex-row lg:items-center", className)}>
      {onSearchChange && (
        <SearchInput
          value={searchValue ?? ""}
          onValueChange={onSearchChange}
          label={searchLabel}
          containerClassName="w-full lg:max-w-xs"
        />
      )}
      {(children || canClear) && (
        <div className="flex flex-wrap items-center gap-2">
          {children}
          {canClear && (
            <Button variant="ghost" size="sm" onClick={onClear} className="text-muted-foreground">
              <FilterX className="size-4" aria-hidden="true" />
              Clear{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
            </Button>
          )}
        </div>
      )}
      {actions && <div className="flex items-center gap-2 lg:ml-auto">{actions}</div>}
    </div>
  );
}
