"use client";

import { ArrowDownRight, ArrowUpRight, ChartColumn } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { cn, formatCurrency } from "@/lib/utils";
import type { DashboardData } from "../types";
import { ChartCard } from "./chart-card";
import { ClientAcquisitionChart } from "./client-acquisition-chart";
import { RankedBarChart } from "./ranked-bar-chart";
import { RevenueTrendChart } from "./revenue-trend-chart";
import { SegmentedBar, type Segment } from "./segmented-bar";

const GRANULARITY_LABEL = { day: "per day", week: "per week", month: "per month" } as const;

function Delta({ value, label }: { value?: number; label: string }) {
  if (value === undefined) return <span className="text-xs text-muted-foreground">No earlier data to compare</span>;
  const up = value >= 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
      <span className={cn("inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-medium", up ? "bg-success/10 text-success" : "bg-danger/10 text-danger")}>
        <Icon className="size-3.5" aria-hidden="true" />
        {Math.abs(value).toFixed(1)}%
      </span>
      {label}
    </span>
  );
}

function NoData({ message }: { message: string }) {
  return <EmptyState variant="plain" icon={ChartColumn} title="No data for this period" description={message} className="py-10" />;
}

export function RevenueTrendCard({ data }: { data: DashboardData }) {
  const { points, total, change } = data.revenueTrend;
  const peak = points.reduce((best, point) => (point.value > best.value ? point : best), points[0] ?? { value: 0, fullLabel: "" });
  return (
    <ChartCard
      className="xl:col-span-2"
      title="Revenue trend"
      description={`Payments received ${GRANULARITY_LABEL[data.range.granularity]}`}
      href="/reports"
      hrefLabel="Reports"
      aside={
        <div className="hidden text-right sm:block">
          <p className="text-xl font-semibold tracking-tight">{formatCurrency(total)}</p>
          <Delta value={change} label="vs previous period" />
        </div>
      }
      summary={`Revenue received in the period: ${formatCurrency(total)}. Highest: ${peak.fullLabel} with ${formatCurrency(peak.value)}.`}
      table={{
        caption: "Revenue by period",
        columns: ["Period", "Revenue"],
        rows: points.map((point) => [point.fullLabel, formatCurrency(point.value)]),
      }}
    >
      <div className="mb-3 sm:hidden">
        <p className="text-xl font-semibold tracking-tight">{formatCurrency(total)}</p>
        <Delta value={change} label="vs previous period" />
      </div>
      {total === 0 ? <NoData message="No payments were received in this period." /> : <RevenueTrendChart points={points} />}
    </ChartCard>
  );
}

export function LeadFunnelCard({ data }: { data: DashboardData }) {
  const first = data.funnel[0]?.count ?? 0;
  const won = data.funnel[data.funnel.length - 1]?.count ?? 0;
  const conversion = first > 0 ? Math.round((won / first) * 100) : 0;
  return (
    <ChartCard
      title="Lead conversion funnel"
      description={`Leads created in the period · ${conversion}% won`}
      href="/pipeline"
      hrefLabel="Pipeline"
      summary={data.funnel.map((stage) => `${stage.label}: ${stage.count}`).join(", ")}
      table={{
        caption: "Lead funnel",
        columns: ["Stage", "Leads", "From previous stage"],
        rows: data.funnel.map((stage) => [stage.label, stage.count, stage.stepRate === null ? "—" : `${stage.stepRate}%`]),
      }}
    >
      {first === 0 ? (
        <NoData message="No leads were created in this period." />
      ) : (
        <RankedBarChart
          valueLabel="leads"
          data={data.funnel.map((stage) => ({
            key: stage.status,
            label: stage.label,
            value: stage.count,
            details: stage.stepRate === null ? [] : [{ label: "of previous stage", value: `${stage.stepRate}%` }],
          }))}
        />
      )}
    </ChartCard>
  );
}

export function LeadSourcesCard({ data }: { data: DashboardData }) {
  const total = data.leadSources.reduce((sum, source) => sum + source.count, 0);
  const pct = (count: number) => (total === 0 ? "0%" : `${Math.round((count / total) * 100)}%`);
  return (
    <ChartCard
      title="Lead sources"
      description="Where new leads came from"
      href="/leads"
      hrefLabel="All leads"
      summary={data.leadSources.map((source) => `${source.label}: ${source.count}`).join(", ") || "No leads"}
      table={{
        caption: "Leads by source",
        columns: ["Source", "Leads", "Share"],
        rows: data.leadSources.map((source) => [source.label, source.count, pct(source.count)]),
      }}
    >
      {total === 0 ? (
        <NoData message="No leads were created in this period." />
      ) : (
        <RankedBarChart
          valueLabel="leads"
          labelWidth={96}
          data={data.leadSources.map((source) => ({ key: source.key, label: source.label, value: source.count, details: [{ label: "of leads", value: pct(source.count) }] }))}
        />
      )}
    </ChartCard>
  );
}

export function ClientAcquisitionCard({ data }: { data: DashboardData }) {
  const total = data.clientAcquisition.reduce((sum, point) => sum + point.value, 0);
  return (
    <ChartCard
      title="Monthly client acquisition"
      description="New clients per month · last 12 months (not affected by the date filter)"
      href="/clients"
      hrefLabel="Clients"
      summary={`${total} new clients in the last 12 months.`}
      table={{
        caption: "New clients by month",
        columns: ["Month", "New clients"],
        rows: data.clientAcquisition.map((point) => [point.fullLabel, point.value]),
      }}
    >
      <ClientAcquisitionChart points={data.clientAcquisition} />
    </ChartCard>
  );
}

export function ProposalAcceptanceCard({ data }: { data: DashboardData }) {
  const { accepted, rejected, awaiting, rate, previousRate } = data.proposals;
  const decided = accepted + rejected;
  const percent = rate === null ? null : Math.round(rate * 100);
  const change = rate !== null && previousRate !== null ? Math.round((rate - previousRate) * 1000) / 10 : undefined;
  const segments: Segment[] = [
    { key: "accepted", label: "Accepted", value: accepted, colorClass: "bg-chart-1" },
    { key: "rejected", label: "Declined", value: rejected, colorClass: "bg-chart-2" },
    { key: "awaiting", label: "Awaiting reply", value: awaiting, colorClass: "bg-chart-3" },
  ];
  return (
    <ChartCard
      title="Proposal acceptance rate"
      description="Proposals sent in the period"
      href="/proposals"
      hrefLabel="Proposals"
      summary={percent === null ? "No proposals were decided in this period." : `${percent}% accepted of ${decided} decided proposals; ${awaiting} awaiting reply.`}
      table={{
        caption: "Proposal outcomes",
        columns: ["Outcome", "Proposals"],
        rows: segments.map((segment) => [segment.label, segment.value]),
      }}
    >
      {accepted + rejected + awaiting === 0 ? (
        <NoData message="No proposals were sent in this period." />
      ) : (
        <div className="flex flex-col gap-5 pt-1">
          <div>
            <p className="text-4xl font-semibold tracking-tight">{percent === null ? "—" : `${percent}%`}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {decided > 0 ? `${accepted} of ${decided} decided proposals accepted` : "No decisions yet"}
            </p>
            <div className="mt-2">
              {change === undefined ? (
                <span className="text-xs text-muted-foreground">No earlier decisions to compare</span>
              ) : (
                <span className="text-xs text-muted-foreground">
                  <span className={cn("font-medium", change >= 0 ? "text-success" : "text-danger")}>
                    {change >= 0 ? "+" : "−"}
                    {Math.abs(change)} pts
                  </span>{" "}
                  vs previous period
                </span>
              )}
            </div>
          </div>
          <SegmentedBar segments={segments} unit="proposals" variant="thin" />
        </div>
      )}
    </ChartCard>
  );
}

export function ProjectStatusCard({ data }: { data: DashboardData }) {
  const colors = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"] as const;
  const segments: Segment[] = data.projectStatus.map((status, index) => ({
    key: status.key,
    label: status.label,
    value: status.count,
    colorClass: colors[index % colors.length] ?? "bg-chart-1",
  }));
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  return (
    <ChartCard
      title="Project status"
      description={`All ${total} projects · current status`}
      href="/projects"
      hrefLabel="Projects"
      summary={segments.map((segment) => `${segment.label}: ${segment.value}`).join(", ")}
      table={{
        caption: "Projects by status",
        columns: ["Status", "Projects"],
        rows: segments.map((segment) => [segment.label, segment.value]),
      }}
    >
      {total === 0 ? <NoData message="No projects yet." /> : <SegmentedBar segments={segments} unit="projects" variant="tall" />}
    </ChartCard>
  );
}
