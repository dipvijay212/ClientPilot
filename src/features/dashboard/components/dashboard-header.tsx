"use client";

import { Download, Ellipsis, RefreshCw, RotateCcw, Search } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button, buttonStyles } from "@/components/ui/button";
import { Dropdown } from "@/components/ui/dropdown";
import { Tabs } from "@/components/ui/tabs";
import { appConfig } from "@/config";
import { cn, formatDate } from "@/lib/utils";
import { DATE_RANGE_OPTIONS } from "../services/dashboard.metrics";
import type { DashboardData, DateRangeId } from "../types";

function greeting(date: Date): string {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

interface DashboardHeaderProps {
  firstName: string;
  data: DashboardData | null;
  rangeId: DateRangeId;
  onRangeChange: (range: DateRangeId) => void;
  refreshing: boolean;
  onRefresh: () => void;
  onGenerateReport: () => void;
  onResetDemoData: () => void;
}

export function DashboardHeader({ firstName, data, rangeId, onRangeChange, refreshing, onRefresh, onGenerateReport, onResetDemoData }: DashboardHeaderProps) {
  const generatedAt = data ? new Date(data.generatedAt) : null;
  const rangeLabel = DATE_RANGE_OPTIONS.find((option) => option.id === rangeId)?.label ?? "";

  return (
    <div className="mb-6 flex flex-col gap-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight">
              {generatedAt ? `${greeting(generatedAt)}, ${firstName}` : `Welcome back, ${firstName}`}
            </h1>
            {appConfig.api.useMock && (
              <Badge tone="warning" dot>
                Demo data
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Here&apos;s how your business is doing
            {data && (
              <>
                {" "}· {rangeLabel} ({formatDate(data.range.from, "MMM d")} – {formatDate(data.range.to, "MMM d, yyyy")})
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={onRefresh} disabled={refreshing} aria-label="Refresh dashboard">
            <RefreshCw className={cn("size-4", refreshing && "animate-spin")} aria-hidden="true" />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          <Button variant="outline" size="sm" onClick={onGenerateReport} disabled={!data}>
            <Download className="size-4" aria-hidden="true" />
            Generate report
          </Button>
          <Link href="/lead-finder" className={buttonStyles({ size: "sm" })}>
            <Search className="size-4" aria-hidden="true" />
            Find new leads
          </Link>
          {appConfig.api.useMock && (
            <Dropdown
              triggerLabel="More dashboard actions"
              triggerClassName={buttonStyles({ variant: "ghost", size: "icon-sm" })}
              trigger={<Ellipsis className="size-4" aria-hidden="true" />}
              items={[{ type: "item", id: "reset", label: "Reset demo data", icon: RotateCcw, onSelect: onResetDemoData }]}
            />
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Tabs
          label="Date range"
          variant="pills"
          value={rangeId}
          onValueChange={(value) => onRangeChange(value as DateRangeId)}
          items={DATE_RANGE_OPTIONS.map((option) => ({ id: option.id, label: option.label }))}
        />
        {generatedAt && (
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {refreshing ? "Updating…" : `Updated ${formatDate(generatedAt, "h:mm a")}`}
          </p>
        )}
      </div>
    </div>
  );
}
