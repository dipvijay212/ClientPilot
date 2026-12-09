import { Table2 } from "lucide-react";
import type { ReactNode } from "react";
import { SectionCard, type SectionCardProps } from "./section-card";

export interface ChartTable {
  caption: string;
  columns: readonly string[];
  rows: readonly (readonly (string | number)[])[];
}

interface ChartCardProps extends Omit<SectionCardProps, "children"> {
  /** Text summary for screen readers (what the chart shows). */
  summary: string;
  table: ChartTable;
  children: ReactNode;
}

/**
 * A chart with its accessible alternatives: a text summary and a
 * "View data" table (also the fallback for low-contrast colours).
 */
export function ChartCard({ summary, table, children, ...section }: ChartCardProps) {
  return (
    <SectionCard {...section}>
      <figure className="flex h-full flex-col">
        <div aria-hidden="true">{children}</div>
        <figcaption className="sr-only">{summary}</figcaption>
        <details className="group mt-3 text-sm">
          <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded text-xs font-medium text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
            <Table2 className="size-3.5" aria-hidden="true" />
            <span className="group-open:hidden">View data</span>
            <span className="hidden group-open:inline">Hide data</span>
          </summary>
          <div className="scrollbar-thin mt-2 max-h-64 overflow-auto rounded-lg border border-border">
            <table className="w-full text-xs">
              <caption className="sr-only">{table.caption}</caption>
              <thead className="sticky top-0 bg-muted">
                <tr>
                  {table.columns.map((column, index) => (
                    <th key={column} scope="col" className={index === 0 ? "px-3 py-2 text-left font-medium" : "px-3 py-2 text-right font-medium"}>
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {table.rows.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {row.map((cell, cellIndex) =>
                      cellIndex === 0 ? (
                        <th key={cellIndex} scope="row" className="px-3 py-1.5 text-left font-normal">
                          {cell}
                        </th>
                      ) : (
                        <td key={cellIndex} className="px-3 py-1.5 text-right tabular-nums">
                          {cell}
                        </td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </figure>
    </SectionCard>
  );
}
