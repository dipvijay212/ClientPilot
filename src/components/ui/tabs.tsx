"use client";

import type { LucideIcon } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TabItem {
  id: string;
  label: ReactNode;
  icon?: LucideIcon;
  count?: number;
  disabled?: boolean;
  /** Panel content. Omit when the tabs only drive external state (e.g. filters). */
  content?: ReactNode;
}

export interface TabsProps {
  items: readonly TabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  variant?: "underline" | "pills";
  label: string;
  className?: string;
  listClassName?: string;
  panelClassName?: string;
}

/** WAI-ARIA tabs with arrow-key navigation. Controlled or uncontrolled. */
export function Tabs({
  items,
  value,
  defaultValue,
  onValueChange,
  variant = "underline",
  label,
  className,
  listClassName,
  panelClassName,
}: TabsProps) {
  const baseId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const [internal, setInternal] = useState(defaultValue ?? items[0]?.id ?? "");
  const current = value ?? internal;
  const active = items.find((item) => item.id === current);

  const select = (id: string) => {
    if (value === undefined) setInternal(id);
    onValueChange?.(id);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const enabled = items.filter((item) => !item.disabled);
    const index = enabled.findIndex((item) => item.id === current);
    let next: number | null = null;
    if (event.key === "ArrowRight") next = (index + 1) % enabled.length;
    if (event.key === "ArrowLeft") next = (index - 1 + enabled.length) % enabled.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = enabled.length - 1;
    const target = next === null ? undefined : enabled[next];
    if (target) {
      event.preventDefault();
      select(target.id);
      listRef.current?.querySelector<HTMLElement>(`[data-tab-id="${CSS.escape(target.id)}"]`)?.focus();
    }
  };

  const hasPanels = items.some((item) => item.content !== undefined);

  return (
    <div className={className}>
      <div
        ref={listRef}
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className={cn(
          "scrollbar-thin flex max-w-full overflow-x-auto",
          variant === "underline" ? "gap-5 border-b border-border" : "inline-flex gap-1 rounded-lg bg-muted p-1",
          listClassName,
        )}
      >
        {items.map((item) => {
          const selected = item.id === current;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`${baseId}-tab-${item.id}`}
              data-tab-id={item.id}
              aria-selected={selected}
              aria-controls={hasPanels ? `${baseId}-panel-${item.id}` : undefined}
              tabIndex={selected ? 0 : -1}
              disabled={item.disabled}
              onClick={() => select(item.id)}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 text-sm font-medium whitespace-nowrap transition-colors outline-none",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50",
                variant === "underline"
                  ? cn("-mb-px border-b-2 px-0.5 pb-3", selected ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")
                  : cn("rounded-md px-3 py-1.5", selected ? "bg-card text-foreground shadow-card" : "text-muted-foreground hover:text-foreground"),
              )}
            >
              {Icon && <Icon className="size-4" aria-hidden="true" />}
              {item.label}
              {item.count !== undefined && (
                <span className={cn("rounded-full px-1.5 text-xs tabular-nums", selected ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground")}>
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {hasPanels && active && (
        <div
          role="tabpanel"
          id={`${baseId}-panel-${active.id}`}
          aria-labelledby={`${baseId}-tab-${active.id}`}
          tabIndex={0}
          className={cn("pt-5 outline-none", panelClassName)}
        >
          {active.content}
        </div>
      )}
    </div>
  );
}
