import { ArrowDownRight, ArrowUpRight, Minus, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Card } from "./card";
import { Skeleton } from "./skeleton";

export interface StatCardProps {
  label: string;
  value: ReactNode;
  icon?: LucideIcon;
  /** Percentage change vs. the previous period, e.g. 12.5 or -3. */
  change?: number;
  /** Text after the change, e.g. "vs last month". */
  changeLabel?: string;
  /** Set for metrics where a decrease is good (e.g. expenses). */
  invertTrend?: boolean;
  hint?: ReactNode;
  loading?: boolean;
  /** Makes the whole card a link (e.g. to the module behind the metric). */
  href?: string;
  className?: string;
}

export function StatCard({
  label,
  value,
  icon: Icon,
  change,
  changeLabel = "vs last period",
  invertTrend,
  hint,
  loading,
  href,
  className,
}: StatCardProps) {
  const direction = change === undefined || change === 0 ? "flat" : change > 0 ? "up" : "down";
  const positive = direction === "flat" ? null : (direction === "up") !== Boolean(invertTrend);
  const TrendIcon = direction === "up" ? ArrowUpRight : direction === "down" ? ArrowDownRight : Minus;

  const card = (
    <Card className={cn("h-full p-5", href && "transition-colors group-hover:border-primary/40", className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        {Icon && (
          <span className="inline-flex size-9 items-center justify-center rounded-lg bg-accent text-primary">
            <Icon className="size-[18px]" aria-hidden="true" />
          </span>
        )}
      </div>
      {loading ? (
        <div aria-busy="true" aria-label={`Loading ${label}`}>
          <Skeleton className="mt-2 h-8 w-28" />
          <Skeleton className="mt-3 h-4 w-36" />
        </div>
      ) : (
        <>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-foreground">{value}</p>
          {change !== undefined && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-medium tabular-nums",
                  positive === null && "bg-muted text-muted-foreground",
                  positive === true && "bg-success/10 text-success",
                  positive === false && "bg-danger/10 text-danger",
                )}
              >
                <TrendIcon className="size-3.5" aria-hidden="true" />
                <span className="sr-only">{direction === "up" ? "Up" : direction === "down" ? "Down" : "No change"}</span>
                {Math.abs(change).toFixed(1)}%
              </span>
              {changeLabel}
            </p>
          )}
          {hint && <p className="mt-2 text-xs text-muted-foreground">{hint}</p>}
        </>
      )}
    </Card>
  );

  if (!href) return card;
  return (
    <Link
      href={href}
      className="group block h-full rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      {card}
    </Link>
  );
}
