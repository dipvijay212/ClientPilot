"use client";

import { Area, AreaChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import type { TimePoint } from "../types";
import { axisTick, compactCurrency, fullCurrency, gridStroke, seriesColor, surfaceColor } from "./chart-theme";
import { ChartTooltipBox } from "./chart-tooltip";

/** Single series → no legend; the card title names it. */
export function RevenueTrendChart({ points }: { points: readonly TimePoint[] }) {
  return (
    <AreaChart
      responsive
      accessibilityLayer={false}
      data={[...points]}
      margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
      style={{ width: "100%", height: 280 }}
    >
      <defs>
        <linearGradient id="revenue-wash" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={seriesColor} stopOpacity={0.14} />
          <stop offset="100%" stopColor={seriesColor} stopOpacity={0.02} />
        </linearGradient>
      </defs>
      <CartesianGrid vertical={false} stroke={gridStroke} />
      <XAxis dataKey="label" tick={axisTick} tickLine={false} axisLine={{ stroke: gridStroke }} minTickGap={16} tickMargin={8} />
      <YAxis tick={axisTick} tickLine={false} axisLine={false} width={56} tickFormatter={(value: number) => compactCurrency.format(value)} />
      <Tooltip
        cursor={{ stroke: "var(--color-muted-foreground)", strokeWidth: 1 }}
        content={({ active, payload }) => {
          const point = payload?.[0]?.payload as TimePoint | undefined;
          if (!active || !point) return null;
          return <ChartTooltipBox title={point.fullLabel} rows={[{ label: "revenue", value: fullCurrency.format(point.value) }]} />;
        }}
      />
      <Area
        type="monotone"
        dataKey="value"
        stroke={seriesColor}
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="url(#revenue-wash)"
        dot={false}
        activeDot={{ r: 5, fill: seriesColor, stroke: surfaceColor, strokeWidth: 2 }}
        isAnimationActive={false}
      />
    </AreaChart>
  );
}
