"use client";

import {
  ArrowRightLeft,
  Bell,
  Bot,
  CalendarClock,
  CircleDollarSign,
  FileText,
  Mail,
  MessageSquareText,
  Pencil,
  Phone,
  Plus,
  ScanSearch,
  Send,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { FormField } from "@/components/ui/form-field";
import { SimulatedBadge } from "@/components/ui/simulated-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { cn, formatCurrency, formatDate, formatRelative } from "@/lib/utils";
import type { Activity, ActivityType, Meeting, Proposal, ProposalStatus, WebsiteAudit } from "@/types";
import { noteSchema, type NoteValues } from "../schemas/lead.schema";

const ACTIVITY_ICONS: Record<ActivityType, LucideIcon> = {
  note: MessageSquareText,
  email: Mail,
  call: Phone,
  meeting: CalendarClock,
  status_change: ArrowRightLeft,
  invoice_sent: Send,
  payment_received: CircleDollarSign,
  ai_suggestion: Bot,
  lead_created: Plus,
  lead_updated: Pencil,
  follow_up: Bell,
  proposal: FileText,
  website_audit: ScanSearch,
  converted: UserCheck,
};

export function ActivityTimeline({ activities, loading, emptyTitle = "No activity yet", emptyDescription }: { activities: readonly Activity[]; loading?: boolean; emptyTitle?: string; emptyDescription?: string }) {
  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        {[0, 1, 2].map((index) => (
          <Skeleton key={index} className="h-12 w-full" />
        ))}
      </div>
    );
  }
  if (activities.length === 0) return <EmptyState variant="plain" icon={MessageSquareText} title={emptyTitle} description={emptyDescription} />;
  return (
    <ol className="relative flex flex-col gap-5 before:absolute before:top-2 before:bottom-2 before:left-4 before:w-px before:bg-border">
      {activities.map((activity) => {
        const Icon = ACTIVITY_ICONS[activity.type];
        return (
          <li key={activity.id} className="relative flex gap-3">
            <span className="relative z-10 inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground">
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 pt-1">
              <p className="text-sm font-medium">{activity.title}</p>
              {activity.description && <p className="mt-0.5 text-sm whitespace-pre-line text-muted-foreground">{activity.description}</p>}
              <time dateTime={activity.createdAt} className="mt-1 block text-xs text-muted-foreground" title={formatDate(activity.createdAt, "MMM d, yyyy h:mm a")}>
                {formatRelative(activity.createdAt)}
              </time>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function AddNoteForm({ onAdd, pending }: { onAdd: (text: string) => Promise<unknown>; pending: boolean }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NoteValues>({ resolver: zodResolver(noteSchema), defaultValues: { text: "" } });
  return (
    <form
      noValidate
      onSubmit={handleSubmit(async ({ text }) => {
        const result = await onAdd(text);
        if (result) reset({ text: "" });
      })}
      className="flex flex-col gap-2"
    >
      <FormField id="lead-note" label="Add a note" error={errors.text?.message}>
        <Textarea id="lead-note" rows={2} placeholder="What happened, what's next…" invalid={Boolean(errors.text)} aria-describedby={errors.text ? "lead-note-description" : undefined} {...register("text")} />
      </FormField>
      <div className="flex justify-end">
        <Button type="submit" size="sm" loading={pending}>
          Add note
        </Button>
      </div>
    </form>
  );
}

const MEETING_LOCATION_LABELS = { google_meet: "Google Meet", zoom: "Zoom", phone: "Phone", in_person: "In person" } as const;

export function MeetingsList({ meetings, now }: { meetings: readonly Meeting[]; now: number }) {
  if (meetings.length === 0) return <p className="text-sm text-muted-foreground">No meetings yet.</p>;
  return (
    <ul className="divide-y divide-border rounded-lg border border-border">
      {meetings.map((meeting) => {
        const upcoming = Date.parse(meeting.startAt) > now;
        return (
          <li key={meeting.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{meeting.title}</p>
              <p className="text-xs text-muted-foreground">
                {formatDate(meeting.startAt, "EEE, MMM d, yyyy · h:mm a")} · {meeting.durationMinutes} min · {MEETING_LOCATION_LABELS[meeting.location]}
              </p>
            </div>
            <Badge tone={upcoming ? "primary" : "neutral"} size="sm">
              {upcoming ? "Upcoming" : "Past"}
            </Badge>
          </li>
        );
      })}
    </ul>
  );
}

const PROPOSAL_STATUS: Record<ProposalStatus, { label: string; tone: BadgeTone }> = {
  draft: { label: "Draft", tone: "neutral" },
  sent: { label: "Sent", tone: "info" },
  viewed: { label: "Viewed", tone: "primary" },
  accepted: { label: "Accepted", tone: "success" },
  rejected: { label: "Rejected", tone: "danger" },
};

export function ProposalHistory({ proposals }: { proposals: readonly Proposal[] }) {
  if (proposals.length === 0) return <EmptyState variant="plain" icon={FileText} title="No proposals yet" description="Use Generate proposal to create a draft from this lead." />;
  return (
    <ul className="divide-y divide-border rounded-lg border border-border">
      {proposals.map((proposal) => (
        <li key={proposal.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <p className="font-medium">{proposal.title}</p>
            <p className="text-xs text-muted-foreground">
              Created {formatDate(proposal.createdAt)}
              {proposal.sentAt && ` · Sent ${formatDate(proposal.sentAt)}`}
              {proposal.respondedAt && ` · Responded ${formatDate(proposal.respondedAt)}`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium tabular-nums">{formatCurrency(proposal.value)}</span>
            <Badge tone={PROPOSAL_STATUS[proposal.status].tone}>{PROPOSAL_STATUS[proposal.status].label}</Badge>
          </div>
        </li>
      ))}
    </ul>
  );
}

const SCORE_LABELS = { performance: "Performance", seo: "SEO", accessibility: "Accessibility", bestPractices: "Best practices" } as const;
const SEVERITY_TONES = { high: "danger", medium: "warning", low: "neutral" } as const;

function scoreClass(value: number) {
  if (value >= 75) return "text-success";
  if (value >= 50) return "text-warning";
  return "text-danger";
}

export function AuditHistory({ audits }: { audits: readonly WebsiteAudit[] }) {
  if (audits.length === 0) return <EmptyState variant="plain" icon={ScanSearch} title="No website audits yet" description="Use Run website audit to check this lead's website." />;
  return (
    <ul className="flex flex-col gap-4">
      {audits.map((audit) => (
        <li key={audit.id} className="rounded-lg border border-border p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{audit.url.replace(/^https?:\/\//, "")}</p>
              <p className="text-xs text-muted-foreground">{formatDate(audit.createdAt, "MMM d, yyyy h:mm a")}</p>
            </div>
            <div className="flex items-center gap-2">
              {audit.simulated && <SimulatedBadge title="Generated in demo mode. No request was made to the website." />}
              <Badge tone={audit.status === "completed" ? "success" : "danger"} size="sm">
                {audit.status === "completed" ? "Completed" : "Failed"}
              </Badge>
            </div>
          </div>
          {audit.scores && (
            <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {(Object.keys(SCORE_LABELS) as (keyof typeof SCORE_LABELS)[]).map((key) => (
                <div key={key} className="rounded-md bg-muted/50 px-3 py-2">
                  <dt className="text-xs text-muted-foreground">{SCORE_LABELS[key]}</dt>
                  <dd className={cn("text-lg font-semibold tabular-nums", scoreClass(audit.scores?.[key] ?? 0))}>{audit.scores?.[key]}</dd>
                </div>
              ))}
            </dl>
          )}
          <p className="mt-3 text-sm">{audit.summary}</p>
          {audit.issues.length > 0 && (
            <details className="mt-2">
              <summary className="cursor-pointer text-sm font-medium text-primary focus-visible:outline-2 focus-visible:outline-primary">{audit.issues.length} issues found</summary>
              <ul className="mt-2 flex flex-col gap-1.5">
                {audit.issues.map((issue) => (
                  <li key={issue.title} className="flex items-start gap-2 text-sm">
                    <Badge tone={SEVERITY_TONES[issue.severity]} size="sm" className="mt-0.5 capitalize">
                      {issue.severity}
                    </Badge>
                    {issue.title}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </li>
      ))}
    </ul>
  );
}
