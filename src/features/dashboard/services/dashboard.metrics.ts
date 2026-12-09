import {
  addDays,
  differenceInCalendarDays,
  eachDayOfInterval,
  eachMonthOfInterval,
  eachWeekOfInterval,
  endOfDay,
  format,
  isWithinInterval,
  parseISO,
  startOfDay,
  startOfMonth,
  subDays,
  subMonths,
} from "date-fns";
import { CLOSED_LEAD_STATUSES, LEAD_PIPELINE, LEAD_SOURCE_LABELS, LEAD_STATUS_LABELS, PROJECT_STATUS_LABELS } from "@/config";
import { calculateInvoiceTotals } from "@/features/invoices/services/invoices.service";
import type { LeadSource, LeadStatus, ProjectStatus } from "@/types";
import type {
  CategoryCount,
  DashboardCollections,
  DashboardData,
  DateRangeId,
  DateRangeOption,
  FunnelStage,
  KpiMetric,
  ResolvedRange,
  TimePoint,
} from "../types";

export const DATE_RANGE_OPTIONS: readonly DateRangeOption[] = [
  { id: "7d", label: "Last 7 days", shortLabel: "7D" },
  { id: "30d", label: "Last 30 days", shortLabel: "30D" },
  { id: "90d", label: "Last 90 days", shortLabel: "90D" },
  { id: "12m", label: "Last 12 months", shortLabel: "12M" },
];

export const DEFAULT_RANGE: DateRangeId = "30d";

const WEEK_OPTIONS = { weekStartsOn: 1 } as const;

export function resolveRange(id: DateRangeId, now: Date): ResolvedRange {
  const to = now;
  const from =
    id === "12m" ? startOfMonth(subMonths(now, 11)) : startOfDay(subDays(now, { "7d": 6, "30d": 29, "90d": 89 }[id]));
  const length = to.getTime() - from.getTime();
  const previousTo = new Date(from.getTime() - 1);
  const previousFrom = new Date(previousTo.getTime() - length);
  const granularity = id === "7d" ? "day" : id === "12m" ? "month" : "week";
  return { id, from, to, previousFrom, previousTo, granularity };
}

const toDate = (iso: string) => parseISO(iso);
const inRange = (iso: string | undefined, from: Date, to: Date) =>
  iso !== undefined && isWithinInterval(toDate(iso), { start: from, end: to });

/** % change, rounded to one decimal; undefined when there is no baseline. */
export function percentChange(current: number, previous: number): number | undefined {
  if (previous === 0) return undefined;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

/** Funnel stages shown on the dashboard (a subset of the full lead pipeline). */
export const FUNNEL_ORDER: readonly LeadStatus[] = ["new", "qualified", "contacted", "interested", "negotiation", "converted"];

/**
 * Position in the full pipeline. Closed statuses count as the furthest stage they
 * imply: a rejected lead was contacted; inactive and do-not-contact leads only count as leads.
 */
function stageIndex(status: LeadStatus): number {
  if (status === "rejected") return LEAD_PIPELINE.indexOf("contacted");
  if (status === "inactive" || status === "do_not_contact") return 0;
  return LEAD_PIPELINE.indexOf(status);
}

function reached(status: LeadStatus, stage: LeadStatus): boolean {
  return stageIndex(status) >= LEAD_PIPELINE.indexOf(stage);
}

interface Bucket {
  key: string;
  start: Date;
  end: Date;
  label: string;
  fullLabel: string;
}

function buckets(range: ResolvedRange): Bucket[] {
  const interval = { start: range.from, end: range.to };
  if (range.granularity === "day") {
    return eachDayOfInterval(interval).map((day) => ({
      key: format(day, "yyyy-MM-dd"),
      start: startOfDay(day),
      end: endOfDay(day),
      label: format(day, "EEE"),
      fullLabel: format(day, "EEE, MMM d"),
    }));
  }
  if (range.granularity === "week") {
    return eachWeekOfInterval(interval, WEEK_OPTIONS).map((weekStart) => {
      const start = weekStart < range.from ? range.from : weekStart;
      const end = endOfDay(addDays(weekStart, 6));
      return {
        key: format(weekStart, "yyyy-'W'II"),
        start,
        end: end > range.to ? range.to : end,
        label: format(start, "MMM d"),
        fullLabel: `Week of ${format(start, "MMM d")}`,
      };
    });
  }
  return eachMonthOfInterval(interval).map((month) => ({
    key: format(month, "yyyy-MM"),
    start: month,
    end: endOfDay(addDays(startOfMonth(addDays(month, 32)), -1)),
    label: format(month, "MMM"),
    fullLabel: format(month, "MMMM yyyy"),
  }));
}

function series<T>(bucketList: Bucket[], items: readonly T[], getDate: (item: T) => string | undefined, getValue: (item: T) => number): TimePoint[] {
  return bucketList.map((bucket) => ({
    key: bucket.key,
    label: bucket.label,
    fullLabel: bucket.fullLabel,
    value: items.reduce((sum, item) => (inRange(getDate(item), bucket.start, bucket.end) ? sum + getValue(item) : sum), 0),
  }));
}

function metric(current: number, previous: number, changeLabel: string, hint?: string, hasBaseline = true): KpiMetric {
  if (!hasBaseline) return { value: current, changeLabel: "no earlier data to compare", hint };
  return { value: current, change: percentChange(current, previous), changeLabel, hint };
}

/**
 * Derive everything the dashboard shows from the raw collections.
 * Pure: same inputs → same output (now is passed in).
 */
export function buildDashboard(data: DashboardCollections, rangeId: DateRangeId, now: Date): DashboardData {
  const range = resolveRange(rangeId, now);
  const { from, to, previousFrom, previousTo } = range;
  const clientName = new Map(data.clients.map((client) => [client.id, client.company]));
  const periodLabel = "vs previous period";
  // Only compare with the previous period if the data actually covers it.
  const dataStart = data.leads.reduce((earliest, lead) => Math.min(earliest, toDate(lead.createdAt).getTime()), now.getTime());
  const hasBaseline = previousFrom.getTime() >= dataStart;
  const comparable = (current: number, previous: number, label: string, hint?: string) => metric(current, previous, label, hint, hasBaseline);

  // ---- Leads
  const leadsNow = data.leads.filter((lead) => inRange(lead.createdAt, from, to));
  const leadsPrev = data.leads.filter((lead) => inRange(lead.createdAt, previousFrom, previousTo));
  const countReached = (leads: typeof leadsNow, stage: LeadStatus) => leads.filter((lead) => reached(lead.status, stage)).length;

  const todayStart = startOfDay(now);
  const yesterdayStart = subDays(todayStart, 1);
  const leadsToday = data.leads.filter((lead) => inRange(lead.createdAt, todayStart, now)).length;
  const leadsYesterday = data.leads.filter((lead) => inRange(lead.createdAt, yesterdayStart, new Date(todayStart.getTime() - 1))).length;

  // ---- Proposals
  const proposalsIn = (start: Date, end: Date) => data.proposals.filter((proposal) => inRange(proposal.sentAt, start, end));
  const proposalsNow = proposalsIn(from, to);
  const proposalsPrev = proposalsIn(previousFrom, previousTo);
  const acceptance = (list: typeof proposalsNow) => {
    const accepted = list.filter((proposal) => proposal.status === "accepted").length;
    const rejected = list.filter((proposal) => proposal.status === "rejected").length;
    return { accepted, rejected, awaiting: list.length - accepted - rejected, rate: accepted + rejected > 0 ? accepted / (accepted + rejected) : null };
  };
  const proposalNow = acceptance(proposalsNow);

  // ---- Clients
  const clientsNow = data.clients.filter((client) => inRange(client.createdAt, from, to)).length;
  const clientsPrev = data.clients.filter((client) => inRange(client.createdAt, previousFrom, previousTo)).length;

  // ---- Projects
  const active = data.projects.filter((project) => project.status === "in_progress" || project.status === "review");
  const dueSoon = active.filter((project) => differenceInCalendarDays(toDate(project.dueDate), now) <= 14).length;

  // ---- Invoices & revenue
  const paid = data.invoices.filter((invoice) => invoice.status === "paid" && invoice.paidAt);
  const total = (invoice: (typeof data.invoices)[number]) => calculateInvoiceTotals(invoice).total;
  const sumPaid = (start: Date, end: Date) => paid.reduce((sum, invoice) => (inRange(invoice.paidAt, start, end) ? sum + total(invoice) : sum), 0);
  const monthStart = startOfMonth(now);
  const lastMonthStart = subMonths(monthStart, 1);
  const lastMonthSameDay = new Date(Math.min(subMonths(now, 1).getTime(), monthStart.getTime() - 1));
  const revenueThisMonth = sumPaid(monthStart, now);
  const revenueLastMonthToDate = sumPaid(lastMonthStart, lastMonthSameDay);

  const outstanding = data.invoices
    .filter((invoice) => invoice.status === "sent" || invoice.status === "overdue")
    .map((invoice) => ({
      invoice,
      clientName: clientName.get(invoice.clientId) ?? "Unknown client",
      total: total(invoice),
      overdue: invoice.status === "overdue" || toDate(invoice.dueDate) < now,
    }))
    .sort((a, b) => a.invoice.dueDate.localeCompare(b.invoice.dueDate));
  const overdueCount = outstanding.filter((item) => item.overdue).length;

  // ---- AI jobs (simulated)
  const pendingAiJobs = data.aiJobs.filter((job) => job.status === "queued" || job.status === "running").length;

  // ---- Charts
  const bucketList = buckets(range);
  const revenuePoints = series(bucketList, paid, (invoice) => invoice.paidAt, total);
  const revenueTotal = sumPaid(from, to);

  const funnel: FunnelStage[] = FUNNEL_ORDER.map((status, index) => {
    const count = countReached(leadsNow, status);
    const previousStatus = index > 0 ? FUNNEL_ORDER[index - 1] : undefined;
    const previousCount = previousStatus ? countReached(leadsNow, previousStatus) : null;
    return {
      status,
      label: status === "new" ? "Leads" : LEAD_STATUS_LABELS[status],
      count,
      stepRate: previousCount ? Math.round((count / previousCount) * 100) : null,
    };
  });

  const leadSources: CategoryCount<LeadSource>[] = (Object.keys(LEAD_SOURCE_LABELS) as LeadSource[])
    .map((source) => ({ key: source, label: LEAD_SOURCE_LABELS[source], count: leadsNow.filter((lead) => lead.source === source).length }))
    .filter((entry) => entry.count > 0)
    .sort((a, b) => b.count - a.count);

  const acquisitionRange: ResolvedRange = { ...resolveRange("12m", now) };
  const clientAcquisition = series(buckets(acquisitionRange), data.clients, (client) => client.createdAt, () => 1);

  const projectStatus: CategoryCount<ProjectStatus>[] = (Object.keys(PROJECT_STATUS_LABELS) as ProjectStatus[]).map((status) => ({
    key: status,
    label: PROJECT_STATUS_LABELS[status],
    count: data.projects.filter((project) => project.status === status).length,
  }));

  // ---- Lists
  const byDesc = <T>(getDate: (item: T) => string | undefined) => (a: T, b: T) => (getDate(b) ?? "").localeCompare(getDate(a) ?? "");

  const followUps = data.leads
    .filter((lead) => lead.nextFollowUpAt && !CLOSED_LEAD_STATUSES.includes(lead.status))
    .filter((lead) => inRange(lead.nextFollowUpAt, subDays(todayStart, 7), endOfDay(addDays(now, 14))))
    .map((lead) => ({ lead, dueAt: lead.nextFollowUpAt ?? "", overdue: toDate(lead.nextFollowUpAt ?? "") < now }))
    .sort((a, b) => a.dueAt.localeCompare(b.dueAt));

  return {
    range,
    generatedAt: now.toISOString(),
    kpis: {
      totalLeads: comparable(leadsNow.length, leadsPrev.length, periodLabel),
      newLeadsToday: metric(leadsToday, leadsYesterday, "vs yesterday"),
      qualifiedLeads: comparable(countReached(leadsNow, "qualified"), countReached(leadsPrev, "qualified"), periodLabel),
      proposalsSent: comparable(proposalsNow.length, proposalsPrev.length, periodLabel),
      interestedLeads: comparable(countReached(leadsNow, "interested"), countReached(leadsPrev, "interested"), periodLabel),
      convertedClients: comparable(clientsNow, clientsPrev, periodLabel),
      activeProjects: { value: active.length, hint: `${dueSoon} due in the next 14 days` },
      monthlyRevenue: metric(revenueThisMonth, revenueLastMonthToDate, "vs same days last month", format(now, "MMMM, 'month to date'")),
      pendingPayments: {
        value: outstanding.reduce((sum, item) => sum + item.total, 0),
        hint: `${outstanding.length} invoice${outstanding.length === 1 ? "" : "s"} · ${overdueCount} overdue`,
      },
      aiTasksPending: { value: pendingAiJobs, hint: "Simulated queue (demo mode)" },
    },
    revenueTrend: { points: revenuePoints, total: revenueTotal, change: hasBaseline ? percentChange(revenueTotal, sumPaid(previousFrom, previousTo)) : undefined },
    funnel,
    leadSources,
    clientAcquisition,
    proposals: { ...proposalNow, previousRate: hasBaseline ? acceptance(proposalsPrev).rate : null },
    projectStatus,
    recentLeads: [...leadsNow].sort(byDesc((lead) => lead.createdAt)).slice(0, 6),
    followUps: followUps.slice(0, 6),
    meetings: data.meetings
      .filter((meeting) => toDate(meeting.startAt) >= now)
      .sort((a, b) => a.startAt.localeCompare(b.startAt))
      .slice(0, 5),
    replies: data.messages.filter((message) => inRange(message.receivedAt, from, to)).sort(byDesc((message) => message.receivedAt)).slice(0, 5),
    activeProjects: active
      .map((project) => ({ project, clientName: clientName.get(project.clientId) ?? "Unknown client", dueInDays: differenceInCalendarDays(toDate(project.dueDate), now) }))
      .sort((a, b) => a.dueInDays - b.dueInDays)
      .slice(0, 5),
    pendingInvoices: outstanding.slice(0, 5),
    aiActivity: data.aiJobs.filter((job) => inRange(job.createdAt, from, to) || job.status === "queued" || job.status === "running").sort(byDesc((job) => job.createdAt)).slice(0, 7),
    automationRuns: data.automationRuns.filter((run) => inRange(run.startedAt, from, to)).sort(byDesc((run) => run.startedAt)).slice(0, 8),
    pendingAiJobs,
  };
}

