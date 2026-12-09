import type {
  AiJob,
  AutomationRun,
  Client,
  InboxMessage,
  Invoice,
  Lead,
  LeadSource,
  LeadStatus,
  Meeting,
  Project,
  ProjectStatus,
  Proposal,
  ServiceStatus,
} from "@/types";

export type DateRangeId = "7d" | "30d" | "90d" | "12m";

export interface DateRangeOption {
  id: DateRangeId;
  label: string;
  shortLabel: string;
}

export interface ResolvedRange {
  id: DateRangeId;
  from: Date;
  to: Date;
  previousFrom: Date;
  previousTo: Date;
  granularity: "day" | "week" | "month";
}

export interface DashboardCollections {
  leads: Lead[];
  clients: Client[];
  projects: Project[];
  invoices: Invoice[];
  proposals: Proposal[];
  meetings: Meeting[];
  messages: InboxMessage[];
  aiJobs: AiJob[];
  automationRuns: AutomationRun[];
}

export interface KpiMetric {
  value: number;
  /** % change vs the comparison period; undefined when there is no baseline. */
  change?: number;
  changeLabel?: string;
  hint?: string;
}

export interface DashboardKpis {
  totalLeads: KpiMetric;
  newLeadsToday: KpiMetric;
  qualifiedLeads: KpiMetric;
  proposalsSent: KpiMetric;
  interestedLeads: KpiMetric;
  convertedClients: KpiMetric;
  activeProjects: KpiMetric;
  monthlyRevenue: KpiMetric;
  pendingPayments: KpiMetric;
  aiTasksPending: KpiMetric;
}

export interface TimePoint {
  key: string;
  label: string;
  /** Full label for tooltips and the data table. */
  fullLabel: string;
  value: number;
}

export interface FunnelStage {
  status: LeadStatus;
  label: string;
  count: number;
  /** % of the previous stage that reached this one. */
  stepRate: number | null;
}

export interface CategoryCount<K extends string = string> {
  key: K;
  label: string;
  count: number;
}

export interface ProposalStats {
  accepted: number;
  rejected: number;
  awaiting: number;
  /** accepted / (accepted + rejected), null when nothing was decided. */
  rate: number | null;
  previousRate: number | null;
}

export interface FollowUpItem {
  lead: Lead;
  dueAt: string;
  overdue: boolean;
}

export interface PendingInvoiceItem {
  invoice: Invoice;
  clientName: string;
  total: number;
  overdue: boolean;
}

export interface ActiveProjectItem {
  project: Project;
  clientName: string;
  dueInDays: number;
}

export interface DashboardData {
  range: ResolvedRange;
  generatedAt: string;
  kpis: DashboardKpis;
  revenueTrend: { points: TimePoint[]; total: number; change?: number };
  funnel: FunnelStage[];
  leadSources: CategoryCount<LeadSource>[];
  clientAcquisition: TimePoint[];
  proposals: ProposalStats;
  projectStatus: CategoryCount<ProjectStatus>[];
  recentLeads: Lead[];
  followUps: FollowUpItem[];
  meetings: Meeting[];
  replies: InboxMessage[];
  activeProjects: ActiveProjectItem[];
  pendingInvoices: PendingInvoiceItem[];
  aiActivity: AiJob[];
  automationRuns: AutomationRun[];
  pendingAiJobs: number;
}

export interface SystemStatusData {
  services: ServiceStatus[];
  pendingAiJobs: number;
  lastSyncedAt: string;
}
