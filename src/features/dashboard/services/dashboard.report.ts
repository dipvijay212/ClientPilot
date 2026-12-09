import { format } from "date-fns";
import { appConfig } from "@/config";
import type { DashboardData, DashboardKpis } from "../types";
import { DATE_RANGE_OPTIONS } from "./dashboard.metrics";

const KPI_LABELS: Record<keyof DashboardKpis, string> = {
  totalLeads: "Total leads",
  newLeadsToday: "New leads today",
  qualifiedLeads: "Qualified leads",
  proposalsSent: "Proposals sent",
  interestedLeads: "Interested leads",
  convertedClients: "Converted clients",
  activeProjects: "Active projects",
  monthlyRevenue: "Monthly revenue (USD, month to date)",
  pendingPayments: "Pending payments (USD)",
  aiTasksPending: "AI tasks pending (simulated)",
};

/** Build a CSV summary of the dashboard for the selected range. */
export function buildDashboardReport(data: DashboardData): { filename: string; rows: (string | number)[][] } {
  const range = DATE_RANGE_OPTIONS.find((option) => option.id === data.range.id)?.label ?? data.range.id;
  const rows: (string | number)[][] = [
    [`${appConfig.name} — business overview`],
    ["Range", `${range} (${format(data.range.from, "yyyy-MM-dd")} to ${format(data.range.to, "yyyy-MM-dd")})`],
    ["Generated", format(new Date(data.generatedAt), "yyyy-MM-dd HH:mm")],
    ["Data source", appConfig.api.useMock ? "Demo mode: generated mock data" : "Backend API"],
    [],
    ["KPI", "Value", "Change %", "Note"],
    ...(Object.keys(KPI_LABELS) as (keyof DashboardKpis)[]).map((key) => {
      const kpi = data.kpis[key];
      return [KPI_LABELS[key], Math.round(kpi.value), kpi.change ?? "", kpi.hint ?? kpi.changeLabel ?? ""];
    }),
    [],
    ["Revenue by period", "USD"],
    ...data.revenueTrend.points.map((point) => [point.fullLabel, point.value]),
    [],
    ["Funnel stage", "Leads", "From previous stage %"],
    ...data.funnel.map((stage) => [stage.label, stage.count, stage.stepRate ?? ""]),
    [],
    ["Lead source", "Leads"],
    ...data.leadSources.map((source) => [source.label, source.count]),
    [],
    ["Proposals", "Count"],
    ["Accepted", data.proposals.accepted],
    ["Declined", data.proposals.rejected],
    ["Awaiting reply", data.proposals.awaiting],
    ["Acceptance rate %", data.proposals.rate === null ? "" : Math.round(data.proposals.rate * 100)],
    [],
    ["Project status", "Projects"],
    ...data.projectStatus.map((status) => [status.label, status.count]),
    [],
    ["Month", "New clients"],
    ...data.clientAcquisition.map((point) => [point.fullLabel, point.value]),
  ];
  return { filename: `clientpilot-report-${data.range.id}-${format(new Date(data.generatedAt), "yyyy-MM-dd")}.csv`, rows };
}
