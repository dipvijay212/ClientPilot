"use client";

import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import type { TimePoint } from "../types";
import { axisTick, gridStroke, seriesColor } from "./chart-theme";
import { ChartTooltipBox } from "./chart-tooltip";

export function ClientAcquisitionChart({ points }: { points: readonly TimePoint[] }) {
  return (
    <BarChart
      responsive
      accessibilityLayer={false}
      data={[...points]}
      margin={{ top: 8, right: 4, bottom: 0, left: 0 }}
      barCategoryGap="28%"
      style={{ width: "100%", height: 240 }}
    >
      <CartesianGrid vertical={false} stroke={gridStroke} />
      <XAxis dataKey="label" tick={axisTick} tickLine={false} axisLine={{ stroke: gridStroke }} interval="preserveStartEnd" tickMargin={8} />
      <YAxis tick={axisTick} tickLine={false} axisLine={false} width={28} allowDecimals={false} />
      <Tooltip
        cursor={{ fill: "var(--color-muted)", opacity: 0.6 }}
        content={({ active, payload }) => {
          const point = payload?.[0]?.payload as TimePoint | undefined;
          if (!active || !point) return null;
          return <ChartTooltipBox title={point.fullLabel} rows={[{ label: point.value === 1 ? "new client" : "new clients", value: point.value }]} />;
        }}
      />
      <Bar dataKey="value" fill={seriesColor} maxBarSize={24} radius={[4, 4, 0, 0]} isAnimationActive={false} />
    </BarChart>
  );
}
