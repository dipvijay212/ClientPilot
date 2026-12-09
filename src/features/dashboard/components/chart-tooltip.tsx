import type { ReactNode } from "react";

export interface ChartTooltipRow {
  label: string;
  value: ReactNode;
}

/** Tooltip body: value leads (strong), label follows; short line key for the series. */
export function ChartTooltipBox({ title, rows }: { title: ReactNode; rows: readonly ChartTooltipRow[] }) {
  return (
    <div className="min-w-36 rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-popover">
      <p className="mb-1 font-medium text-muted-foreground">{title}</p>
      <ul className="flex flex-col gap-1">
        {rows.map((row) => (
          <li key={row.label} className="flex items-center gap-2">
            <span className="h-0.5 w-3 shrink-0 rounded-full bg-primary" aria-hidden="true" />
            <span className="text-sm font-semibold text-foreground tabular-nums">{row.value}</span>
            <span className="text-muted-foreground">{row.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
