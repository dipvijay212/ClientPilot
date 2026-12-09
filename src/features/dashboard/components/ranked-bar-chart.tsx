"use client";

import { Bar, BarChart, LabelList, Tooltip, XAxis, YAxis } from "recharts";
import { axisTick, seriesColor } from "./chart-theme";
import { ChartTooltipBox, type ChartTooltipRow } from "./chart-tooltip";

export interface RankedBarDatum {
  key: string;
  label: string;
  value: number;
  /** Extra tooltip rows (e.g. step conversion). */
  details?: ChartTooltipRow[];
}

const ROW_HEIGHT = 36;

/**
 * Horizontal bars in one hue (length carries the value), value at the tip.
 * Used for the funnel (natural order) and lead sources (largest first).
 */
export function RankedBarChart({ data, valueLabel, labelWidth = 104 }: { data: readonly RankedBarDatum[]; valueLabel: string; labelWidth?: number }) {
  return (
    <BarChart
      responsive
      accessibilityLayer={false}
      layout="vertical"
      data={[...data]}
      margin={{ top: 0, right: 40, bottom: 0, left: 0 }}
      barCategoryGap={8}
      style={{ width: "100%", height: Math.max(data.length * ROW_HEIGHT, ROW_HEIGHT) + 8 }}
    >
      <XAxis type="number" hide domain={[0, "dataMax"]} />
      <YAxis type="category" dataKey="label" tick={axisTick} tickLine={false} axisLine={false} width={labelWidth} />
      <Tooltip
        cursor={{ fill: "var(--color-muted)", opacity: 0.6 }}
        content={({ active, payload }) => {
          const datum = payload?.[0]?.payload as RankedBarDatum | undefined;
          if (!active || !datum) return null;
          return <ChartTooltipBox title={datum.label} rows={[{ label: valueLabel, value: datum.value.toLocaleString() }, ...(datum.details ?? [])]} />;
        }}
      />
      <Bar dataKey="value" fill={seriesColor} barSize={18} radius={[0, 4, 4, 0]} minPointSize={2} isAnimationActive={false}>
        <LabelList dataKey="value" position="right" offset={8} style={{ fill: "var(--color-foreground)", fontSize: 12, fontWeight: 600 }} />
      </Bar>
    </BarChart>
  );
}
