"use client";

import {
  AlertTriangle,
  Bot,
  CalendarDays,
  CircleCheck,
  CircleX,
  Clock,
  FileSearch,
  FilePen,
  Inbox,
  ListTodo,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Radar,
  ScanSearch,
  Send,
  Video,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { LEAD_SOURCE_LABELS, LEAD_STATUS_LABELS } from "@/config";
import { AI_AGENT_LABELS } from "@/features/ai-agents/constants";
import { cn, formatCurrency, formatDate, formatRelative } from "@/lib/utils";
import type { AiAgentId, AiJobStatus, AutomationRun, AutomationRunStatus, Lead, LeadStatus, MeetingLocation, ReplySentiment } from "@/types";
import type { DashboardData } from "../types";
import { SectionCard } from "./section-card";
import { SimulatedBadge } from "./simulated-badge";

const LEAD_STATUS_TONES: Record<LeadStatus, BadgeTone> = {
  new: "info",
  contacted: "neutral",
  interested: "primary",
  qualified: "primary",
  proposal_sent: "warning",
  won: "success",
  lost: "danger",
};

const rowLink =
  "flex items-center gap-3 rounded-lg px-2 py-2.5 -mx-2 transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-primary";

function ListEmpty({ icon, title, description }: { icon: LucideIcon; title: string; description: string }) {
  return <EmptyState variant="plain" icon={icon} title={title} description={description} className="py-8" />;
}

// ------------------------------------------------------------------ Recent leads
export function RecentLeadsCard({ data }: { data: DashboardData }) {
  const router = useRouter();
  const columns: DataTableColumn<Lead>[] = [
    {
      id: "lead",
      header: "Lead",
      cell: (lead) => (
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={lead.name} size="sm" />
          <div className="min-w-0">
            <p className="truncate font-medium">{lead.name}</p>
            <p className="truncate text-xs text-muted-foreground">{lead.company}</p>
          </div>
        </div>
      ),
    },
    { id: "source", header: "Source", hideBelow: "md", cell: (lead) => <span className="text-muted-foreground">{LEAD_SOURCE_LABELS[lead.source]}</span> },
    {
      id: "score",
      header: "Score",
      hideBelow: "sm",
      align: "right",
      cell: (lead) => <span className="font-medium tabular-nums">{lead.score}</span>,
    },
    { id: "status", header: "Status", cell: (lead) => <Badge tone={LEAD_STATUS_TONES[lead.status]}>{LEAD_STATUS_LABELS[lead.status]}</Badge> },
    {
      id: "added",
      header: "Added",
      hideBelow: "lg",
      align: "right",
      cell: (lead) => <time dateTime={lead.createdAt} className="whitespace-nowrap text-muted-foreground">{formatRelative(lead.createdAt)}</time>,
    },
  ];

  return (
    <SectionCard title="Recent leads" description="Newest leads in the period" href="/leads" className="xl:col-span-2" bodyClassName="px-0 pb-2">
      <DataTable
        variant="bare"
        caption="Recent leads"
        columns={columns}
        data={data.recentLeads}
        getRowId={(lead) => lead.id}
        onRowClick={() => router.push("/leads")}
        emptyState={<ListEmpty icon={Radar} title="No new leads" description="No leads were added in this period. Try a longer date range or run Lead Finder." />}
      />
    </SectionCard>
  );
}

// ------------------------------------------------------------------ Follow-ups
export function FollowUpsCard({ data }: { data: DashboardData }) {
  const overdue = data.followUps.filter((item) => item.overdue).length;
  return (
    <SectionCard
      title="Upcoming follow-ups"
      description="Next 14 days"
      href="/follow-ups"
      badge={overdue > 0 ? <Badge tone="danger" size="sm">{overdue} overdue</Badge> : undefined}
    >
      {data.followUps.length === 0 ? (
        <ListEmpty icon={ListTodo} title="All caught up" description="No follow-ups are due in the next two weeks." />
      ) : (
        <ul className="flex flex-col">
          {data.followUps.map(({ lead, dueAt, overdue: isOverdue }) => (
            <li key={lead.id}>
              <Link href="/follow-ups" className={rowLink}>
                <span className={cn("inline-flex size-8 shrink-0 items-center justify-center rounded-lg", isOverdue ? "bg-danger/10 text-danger" : "bg-accent text-primary")}>
                  {isOverdue ? <AlertTriangle className="size-4" aria-hidden="true" /> : <Clock className="size-4" aria-hidden="true" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{lead.name}</span>
                  <span className="block truncate text-xs text-muted-foreground">{lead.company} · {LEAD_STATUS_LABELS[lead.status]}</span>
                </span>
                <span className={cn("text-xs whitespace-nowrap", isOverdue ? "font-medium text-danger" : "text-muted-foreground")}>
                  {isOverdue ? "Overdue · " : ""}
                  <time dateTime={dueAt}>{formatRelative(dueAt)}</time>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

// ------------------------------------------------------------------ Meetings
const LOCATION_ICONS: Record<MeetingLocation, { icon: LucideIcon; label: string }> = {
  google_meet: { icon: Video, label: "Google Meet" },
  zoom: { icon: Video, label: "Zoom" },
  phone: { icon: Phone, label: "Phone" },
  in_person: { icon: MapPin, label: "In person" },
};

export function MeetingsCard({ data }: { data: DashboardData }) {
  return (
    <SectionCard title="Upcoming meetings" description="Scheduled calls" href="/meetings">
      {data.meetings.length === 0 ? (
        <ListEmpty icon={CalendarDays} title="No upcoming meetings" description="Nothing is scheduled yet." />
      ) : (
        <ul className="flex flex-col">
          {data.meetings.map((meeting) => {
            const location = LOCATION_ICONS[meeting.location];
            const LocationIcon = location.icon;
            return (
              <li key={meeting.id}>
                <Link href="/meetings" className={rowLink}>
                  <span className="flex w-11 shrink-0 flex-col items-center rounded-lg border border-border py-1">
                    <span className="text-[10px] font-medium text-primary uppercase">{formatDate(meeting.startAt, "MMM")}</span>
                    <span className="text-base leading-tight font-semibold">{formatDate(meeting.startAt, "d")}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{meeting.title}</span>
                    <span className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                      <time dateTime={meeting.startAt}>{formatDate(meeting.startAt, "EEE h:mm a")}</time>· {meeting.durationMinutes} min ·
                      <LocationIcon className="size-3" aria-hidden="true" />
                      {location.label}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}

// ------------------------------------------------------------------ Client replies
const SENTIMENT: Record<ReplySentiment, { tone: BadgeTone; label: string }> = {
  positive: { tone: "success", label: "Positive" },
  neutral: { tone: "neutral", label: "Neutral" },
  negative: { tone: "danger", label: "Not interested" },
};

export function RepliesCard({ data }: { data: DashboardData }) {
  const unread = data.replies.filter((reply) => !reply.read).length;
  return (
    <SectionCard
      title="Recent client replies"
      description="Inbound email in the period"
      href="/inbox"
      hrefLabel="Inbox"
      badge={unread > 0 ? <Badge tone="primary" size="sm">{unread} unread</Badge> : undefined}
    >
      {data.replies.length === 0 ? (
        <ListEmpty icon={Inbox} title="No replies" description="No replies were received in this period." />
      ) : (
        <ul className="flex flex-col">
          {data.replies.map((reply) => (
            <li key={reply.id}>
              <Link href="/inbox" className={cn(rowLink, "items-start")}>
                <span className="relative mt-0.5">
                  <Avatar name={reply.fromName} size="sm" />
                  {!reply.read && <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-primary ring-2 ring-card" aria-hidden="true" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className={cn("truncate text-sm", reply.read ? "font-medium" : "font-semibold")}>
                      {reply.fromName}
                      {!reply.read && <span className="sr-only"> (unread)</span>}
                    </span>
                    <time dateTime={reply.receivedAt} className="shrink-0 text-xs text-muted-foreground">{formatRelative(reply.receivedAt)}</time>
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">{reply.company} · {reply.subject}</span>
                  <span className="mt-1 line-clamp-1 block text-xs text-foreground/80">{reply.snippet}</span>
                  <Badge tone={SENTIMENT[reply.sentiment].tone} size="sm" className="mt-1.5">
                    {SENTIMENT[reply.sentiment].label}
                  </Badge>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

// ------------------------------------------------------------------ Active projects
export function ActiveProjectsCard({ data }: { data: DashboardData }) {
  return (
    <SectionCard title="Active projects" description="In progress or in review, by due date" href="/projects">
      {data.activeProjects.length === 0 ? (
        <ListEmpty icon={FileSearch} title="No active projects" description="Projects in progress will show up here." />
      ) : (
        <ul className="flex flex-col gap-1">
          {data.activeProjects.map(({ project, clientName, dueInDays }) => (
            <li key={project.id}>
              <Link href="/projects" className={cn(rowLink, "flex-col items-stretch gap-2")}>
                <span className="flex items-center justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{project.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">{clientName}</span>
                  </span>
                  <span
                    className={cn(
                      "shrink-0 text-xs whitespace-nowrap",
                      dueInDays < 0 ? "font-medium text-danger" : dueInDays <= 7 ? "font-medium text-warning" : "text-muted-foreground",
                    )}
                  >
                    {dueInDays < 0 ? `${Math.abs(dueInDays)}d overdue` : dueInDays === 0 ? "Due today" : `Due in ${dueInDays}d`}
                  </span>
                </span>
                <span className="flex items-center gap-3">
                  <span
                    className="h-2 flex-1 overflow-hidden rounded-full bg-accent"
                    role="progressbar"
                    aria-valuenow={project.progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${project.name} progress`}
                  >
                    <span className="block h-full rounded-full bg-primary" style={{ width: `${project.progress}%` }} />
                  </span>
                  <span className="w-9 text-right text-xs font-medium tabular-nums">{project.progress}%</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

// ------------------------------------------------------------------ Pending invoices
export function PendingInvoicesCard({ data }: { data: DashboardData }) {
  const total = data.kpis.pendingPayments.value;
  return (
    <SectionCard
      title="Pending invoices"
      description={`${formatCurrency(total)} outstanding`}
      href="/invoices"
    >
      {data.pendingInvoices.length === 0 ? (
        <ListEmpty icon={CircleCheck} title="Nothing outstanding" description="Every invoice has been paid." />
      ) : (
        <ul className="flex flex-col">
          {data.pendingInvoices.map(({ invoice, clientName, total: amount, overdue }) => (
            <li key={invoice.id}>
              <Link href="/invoices" className={rowLink}>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{clientName}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {invoice.number} · due <time dateTime={invoice.dueDate}>{formatDate(invoice.dueDate)}</time>
                  </span>
                </span>
                <span className="flex flex-col items-end gap-1">
                  <span className="text-sm font-semibold tabular-nums">{formatCurrency(amount)}</span>
                  {overdue ? <Badge tone="danger" size="sm">Overdue</Badge> : <Badge tone="info" size="sm">Sent</Badge>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

// ------------------------------------------------------------------ AI agent activity (simulated)
const AGENT_ICONS: Record<AiAgentId, LucideIcon> = {
  lead_finder: Radar,
  website_auditor: ScanSearch,
  proposal_writer: FilePen,
  outreach_writer: Send,
  follow_up_assistant: Mail,
  reporting: FileSearch,
};

const JOB_STATUS: Record<AiJobStatus, { tone: BadgeTone; label: string; icon: LucideIcon }> = {
  queued: { tone: "neutral", label: "Queued", icon: Clock },
  running: { tone: "info", label: "Running", icon: Loader2 },
  completed: { tone: "success", label: "Done", icon: CircleCheck },
  failed: { tone: "danger", label: "Failed", icon: CircleX },
};

export function AiActivityCard({ data }: { data: DashboardData }) {
  return (
    <SectionCard title="AI agent activity" description="Latest agent jobs" href="/ai-agents" badge={<SimulatedBadge />}>
      {data.aiActivity.length === 0 ? (
        <ListEmpty icon={Bot} title="No agent activity" description="AI agents haven't run in this period." />
      ) : (
        <ol className="relative flex flex-col gap-4 border-l border-border pl-5">
          {data.aiActivity.map((job) => {
            const AgentIcon = AGENT_ICONS[job.agent];
            const status = JOB_STATUS[job.status];
            const StatusIcon = status.icon;
            return (
              <li key={job.id} className="relative">
                <span className="absolute top-0 -left-[33px] inline-flex size-6 items-center justify-center rounded-full border border-border bg-card text-primary">
                  <AgentIcon className="size-3.5" aria-hidden="true" />
                </span>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{job.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {AI_AGENT_LABELS[job.agent]} · <time dateTime={job.createdAt}>{formatRelative(job.createdAt)}</time>
                    </p>
                    {job.summary && <p className="mt-1 text-xs text-foreground/80">{job.summary}</p>}
                  </div>
                  <Badge tone={status.tone} size="sm">
                    <StatusIcon className={cn("size-3", job.status === "running" && "animate-spin")} aria-hidden="true" />
                    {status.label}
                  </Badge>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </SectionCard>
  );
}

// ------------------------------------------------------------------ Automation history (simulated)
const RUN_STATUS: Record<AutomationRunStatus, { tone: BadgeTone; label: string; icon: LucideIcon }> = {
  success: { tone: "success", label: "Success", icon: CircleCheck },
  failed: { tone: "danger", label: "Failed", icon: CircleX },
  skipped: { tone: "neutral", label: "Skipped", icon: Clock },
};

function formatDuration(ms: number): string {
  return ms < 1000 ? `${ms} ms` : ms < 60_000 ? `${(ms / 1000).toFixed(1)} s` : `${Math.round(ms / 60_000)} min`;
}

export function AutomationHistoryCard({ data }: { data: DashboardData }) {
  const columns: DataTableColumn<AutomationRun>[] = [
    {
      id: "automation",
      header: "Automation",
      cell: (run) => (
        <div className="min-w-0">
          <p className="truncate font-medium">{run.automationName}</p>
          {run.error && <p className="truncate text-xs text-danger">{run.error}</p>}
        </div>
      ),
    },
    { id: "trigger", header: "Trigger", hideBelow: "md", cell: (run) => <span className="text-muted-foreground capitalize">{run.trigger}</span> },
    {
      id: "status",
      header: "Status",
      cell: (run) => {
        const status = RUN_STATUS[run.status];
        const Icon = status.icon;
        return (
          <Badge tone={status.tone}>
            <Icon className="size-3" aria-hidden="true" />
            {status.label}
          </Badge>
        );
      },
    },
    { id: "items", header: "Items", align: "right", hideBelow: "lg", cell: (run) => <span className="tabular-nums">{run.itemsProcessed}</span> },
    { id: "duration", header: "Duration", align: "right", hideBelow: "sm", cell: (run) => <span className="text-muted-foreground tabular-nums">{formatDuration(run.durationMs)}</span> },
    {
      id: "started",
      header: "Ran",
      align: "right",
      cell: (run) => <time dateTime={run.startedAt} className="whitespace-nowrap text-muted-foreground">{formatRelative(run.startedAt)}</time>,
    },
  ];

  return (
    <SectionCard title="Automation history" description="Recent executions" href="/automations" badge={<SimulatedBadge />} bodyClassName="px-0 pb-2">
      <DataTable
        variant="bare"
        caption="Automation execution history"
        columns={columns}
        data={data.automationRuns}
        getRowId={(run) => run.id}
        emptyState={<ListEmpty icon={Bot} title="No automation runs" description="No automations ran in this period." />}
      />
    </SectionCard>
  );
}
