"use client";

import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export interface Segment {
  key: string;
  label: string;
  value: number;
  /** Tailwind background class from the validated chart palette, e.g. "bg-chart-1". */
  colorClass: string;
}

/**
 * One whole split into parts. "tall" prints the share inside a block when it
 * fits (near-black ink); "thin" prints nothing. Legend names parts in block order.
 */
export function SegmentedBar({ segments, variant = "tall", unit }: { segments: readonly Segment[]; variant?: "tall" | "thin"; unit: string }) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  const visible = segments.filter((segment) => segment.value > 0);
  const share = (value: number) => (total === 0 ? 0 : Math.round((value / total) * 100));

  return (
    <div>
      <div className={cn("flex w-full gap-0.5", variant === "tall" ? "h-7" : "h-2")}>
        {visible.map((segment) => {
          const percent = share(segment.value);
          return (
            <Tooltip key={segment.key} content={`${segment.label}: ${segment.value} ${unit} (${percent}%)`} side="top" decorative>
              <span
                className={cn(
                  "flex h-full min-w-1 items-center overflow-visible transition-opacity hover:opacity-85",
                  variant === "tall" ? "rounded px-2" : "rounded-full",
                  segment.colorClass,
                )}
                style={{ flexGrow: segment.value, flexBasis: 0 }}
              >
                {variant === "tall" && percent >= 12 && (
                  <span className="text-xs font-semibold whitespace-nowrap text-chart-ink">{percent}%</span>
                )}
              </span>
            </Tooltip>
          );
        })}
        {visible.length === 0 && <span className="h-full w-full rounded bg-muted" />}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
        {segments.map((segment) => (
          <li key={segment.key} className="flex items-center gap-1.5 text-muted-foreground">
            <span className={cn("size-2.5 rounded-sm", segment.colorClass)} aria-hidden="true" />
            {segment.label}
            <span className="font-medium text-foreground tabular-nums">{segment.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
