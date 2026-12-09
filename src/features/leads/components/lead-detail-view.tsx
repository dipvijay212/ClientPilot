"use client";

import { ArrowLeft, Ban, Bell, CalendarPlus, FileText, Mail, Pencil, ScanSearch, Trash2, UserCheck, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/alert";
import { Button, buttonStyles } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs } from "@/components/ui/tabs";
import { LEAD_SOURCE_LABELS, LEAD_STATUS_LABELS } from "@/config";
import { useNow } from "@/hooks";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import { selectActivitiesFor, useActivityStore } from "@/store/activity.store";
import { useLeadStore } from "@/store/leads.store";
import type { EntityId, Lead } from "@/types";
import { LEAD_STATUSES } from "../constants";
import { useLeadActions, type LeadActionId } from "../hooks/use-lead-actions";
import { useLeadRelated } from "../hooks/use-lead-related";
import { getOutreachBlock, type OutreachAction } from "../services/lead-outreach";
import { getLeadScoreBreakdown } from "../services/lead-scoring";
import { ComposeEmailModal, ConvertLeadModal, FollowUpModal, MeetingModal } from "./lead-action-modals";
import { EligibilityBadge, LeadStatusBadge, PriorityBadge } from "./lead-badges";
import { LeadFormModal } from "./lead-form-modal";
import { ActivityTimeline, AddNoteForm, AuditHistory, MeetingsList, ProposalHistory } from "./lead-histories";

type ModalId = "edit" | "delete" | "email" | "follow_up" | "meeting" | "convert" | null;

const CONTACT_TYPES = new Set(["email", "call", "meeting", "follow_up"]);

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[9rem_1fr] gap-3 py-2 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words">{children ?? <span className="text-muted-foreground">—</span>}</dd>
    </div>
  );
}

function QuickAction({
  icon: Icon,
  label,
  onClick,
  blocked,
  loading,
}: {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
  blocked?: string | null;
  loading?: boolean;
}) {
  return (
    <Button variant="outline" size="sm" onClick={onClick} disabled={Boolean(blocked)} loading={loading} title={blocked ?? undefined} aria-description={blocked ?? undefined} className="justify-start">
      {!loading && <Icon className="size-4" aria-hidden="true" />}
      {label}
    </Button>
  );
}

function ScoreBreakdownCard({ lead, onApply, applying }: { lead: Lead; onApply: (score: number) => void; applying: boolean }) {
  const breakdown = useMemo(() => getLeadScoreBreakdown(lead), [lead]);
  return (
    <Card as="section" aria-labelledby="score-breakdown-title">
      <CardHeader>
        <CardTitle id="score-breakdown-title">Lead score: {lead.score}</CardTitle>
        <CardDescription>How the score is built from this lead&apos;s data.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <table className="w-full text-sm">
          <caption className="sr-only">Lead score breakdown</caption>
          <tbody className="divide-y divide-border">
            {breakdown.factors.map((factor) => (
              <tr key={factor.label}>
                <th scope="row" className="py-1.5 pr-3 text-left font-normal text-muted-foreground">
                  {factor.label}
                </th>
                <td className="py-1.5 text-right font-medium tabular-nums">{factor.points > 0 ? `+${factor.points}` : factor.points}</td>
              </tr>
            ))}
            <tr>
              <th scope="row" className="py-1.5 pr-3 text-left font-medium">
                Calculated (0–100)
              </th>
              <td className="py-1.5 text-right font-semibold tabular-nums">{breakdown.calculated}</td>
            </tr>
            {breakdown.adjustment !== 0 && (
              <tr>
                <th scope="row" className="py-1.5 pr-3 text-left font-normal text-muted-foreground">
                  {lead.discovery ? "Lead Finder signals and manual changes" : "Manual adjustment"}
                </th>
                <td className="py-1.5 text-right font-medium tabular-nums">{breakdown.adjustment > 0 ? `+${breakdown.adjustment}` : breakdown.adjustment}</td>
              </tr>
            )}
          </tbody>
        </table>
        {breakdown.adjustment !== 0 && (
          <Button variant="outline" size="sm" onClick={() => onApply(breakdown.calculated)} loading={applying} className="self-start">
            Use calculated score ({breakdown.calculated})
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export function LeadDetailView({ leadId }: { leadId: EntityId }) {
  const router = useRouter();
  const leadsStatus = useLeadStore((state) => state.status);
  const loadLeads = useLeadStore((state) => state.load);
  const updateLead = useLeadStore((state) => state.updateLead);
  const removeLeads = useLeadStore((state) => state.removeLeads);
  const lead = useLeadStore((state) => state.leads.find((item) => item.id === leadId));
  const allActivities = useActivityStore((state) => state.activities);
  const activitiesStatus = useActivityStore((state) => state.status);
  const loadActivities = useActivityStore((state) => state.load);
  const related = useLeadRelated(leadId);
  const actions = useLeadActions(lead, () => void related.reload());
  const [modal, setModal] = useState<ModalId>(null);
  const [tab, setTab] = useState("activity");
  const [statusSaving, setStatusSaving] = useState(false);
  const now = useNow();

  useEffect(() => {
    void loadLeads();
    void loadActivities();
  }, [loadLeads, loadActivities]);

  const activities = useMemo(() => selectActivitiesFor(allActivities, "lead", leadId), [allActivities, leadId]);
  const contactActivities = activities.filter((activity) => CONTACT_TYPES.has(activity.type));

  if (leadsStatus === "idle" || leadsStatus === "loading") {
    return (
      <div className="flex flex-col gap-6" aria-busy="true">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-24 w-full" />
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-80 lg:col-span-2" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  if (!lead) {
    return (
      <EmptyState
        icon={Ban}
        title="Lead not found"
        description="It may have been deleted."
        action={
          <Link href="/leads" className={buttonStyles({ variant: "outline", size: "sm" })}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to leads
          </Link>
        }
      />
    );
  }

  const outreachBlock = getOutreachBlock(lead);
  const blockFor = (action: OutreachAction) => getOutreachBlock(lead, action);
  const isPending = (id: LeadActionId) => actions.pending === id;
  const location = [lead.address?.street, lead.address?.city, lead.address?.state, lead.address?.country].filter(Boolean).join(", ");

  const changeStatus = async (next: string) => {
    const status = LEAD_STATUSES.find((value) => value === next);
    if (!status || status === lead.status) return;
    setStatusSaving(true);
    const result = await updateLead(lead.id, { status });
    setStatusSaving(false);
    if (!result.ok) toast.error(result.error.message);
    else toast.success(`Status changed to ${LEAD_STATUS_LABELS[status]}`, { description: status === "do_not_contact" ? "Outreach is now disabled and the follow-up was cleared." : undefined });
  };

  const applyScore = async (score: number) => {
    setStatusSaving(true);
    const result = await updateLead(lead.id, { score }, { type: "lead_updated", title: `Score set to calculated value ${score}` });
    setStatusSaving(false);
    if (!result.ok) toast.error(result.error.message);
  };

  return (
    <>
      <Link href="/leads" className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary">
        <ArrowLeft className="size-4" aria-hidden="true" />
        All leads
      </Link>
      <PageHeader
        title={lead.company}
        badge={<LeadStatusBadge status={lead.status} />}
        description={[lead.name, lead.industry, lead.address?.city].filter(Boolean).join(" · ") || undefined}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setModal("edit")}>
              <Pencil className="size-4" aria-hidden="true" />
              Edit
            </Button>
            <Button variant="outline" size="sm" onClick={() => setModal("delete")} className="text-danger">
              <Trash2 className="size-4" aria-hidden="true" />
              Delete
            </Button>
          </>
        }
      />

      <div className="flex flex-col gap-6">
        {outreachBlock && (
          <Alert tone="danger" title="Do not contact" icon={Ban}>
            {outreachBlock} Change the status or contact eligibility first if this was a mistake.
          </Alert>
        )}
        {!outreachBlock && lead.contactEligibility === "needs_review" && (
          <Alert tone="warning" title="Contact details need review">
            This data has not been verified. Check the business and its public contact details before reaching out.
          </Alert>
        )}

        <Card as="section" aria-labelledby="quick-actions-title">
          <CardContent className="flex flex-col gap-3">
            <h2 id="quick-actions-title" className="text-sm font-semibold">
              Quick actions
            </h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
              <QuickAction icon={ScanSearch} label="Run website audit" onClick={() => void actions.runAudit()} loading={isPending("run_audit")} blocked={lead.contact.website ? null : "Add a website to run an audit."} />
              <QuickAction icon={FileText} label="Generate proposal" onClick={() => void actions.generateProposal()} loading={isPending("generate_proposal")} blocked={blockFor("generate_proposal")} />
              <QuickAction icon={Mail} label="Compose email" onClick={() => setModal("email")} blocked={blockFor("compose_email")} />
              <QuickAction icon={Bell} label="Schedule follow-up" onClick={() => setModal("follow_up")} blocked={blockFor("schedule_follow_up")} />
              <QuickAction icon={CalendarPlus} label="Schedule meeting" onClick={() => setModal("meeting")} blocked={blockFor("schedule_meeting")} />
              <QuickAction
                icon={UserCheck}
                label={lead.convertedClientId ? "Converted" : "Convert to client"}
                onClick={() => setModal("convert")}
                blocked={lead.convertedClientId ? "This lead is already a client." : null}
              />
            </div>
            {outreachBlock && <p className="text-xs text-muted-foreground">Outreach actions are disabled for this lead.</p>}
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card as="section" aria-label="Lead history" className="lg:col-span-2">
            <CardContent>
              <Tabs
                label="Lead history"
                value={tab}
                onValueChange={setTab}
                items={[
                  {
                    id: "activity",
                    label: "Notes & activity",
                    count: activities.length,
                    content: (
                      <div className="flex flex-col gap-6">
                        <AddNoteForm onAdd={actions.addNote} pending={isPending("add_note")} />
                        <ActivityTimeline activities={activities} loading={activitiesStatus === "idle" || activitiesStatus === "loading"} />
                      </div>
                    ),
                  },
                  {
                    id: "contact",
                    label: "Contact history",
                    count: contactActivities.length + related.meetings.length,
                    content: (
                      <div className="flex flex-col gap-6">
                        <section className="flex flex-col gap-3">
                          <h3 className="text-sm font-semibold">Meetings</h3>
                          <MeetingsList meetings={related.meetings} now={now} />
                        </section>
                        <section className="flex flex-col gap-3">
                          <h3 className="text-sm font-semibold">Emails, calls and follow-ups</h3>
                          <ActivityTimeline activities={contactActivities} emptyTitle="No contact yet" emptyDescription="Logged emails, calls and follow-ups appear here." />
                        </section>
                      </div>
                    ),
                  },
                  { id: "proposals", label: "Proposals", count: related.proposals.length, content: <ProposalHistory proposals={related.proposals} /> },
                  { id: "audits", label: "Website audits", count: related.audits.length, content: <AuditHistory audits={related.audits} /> },
                ]}
              />
              {related.error && <Alert tone="warning" className="mt-4">Some history could not be loaded: {related.error}</Alert>}
            </CardContent>
          </Card>

          <div className="flex flex-col gap-6">
            <Card as="section" aria-labelledby="lead-details-title">
              <CardHeader>
                <CardTitle id="lead-details-title">Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-3">
                  <label htmlFor="lead-status" className="mb-1.5 block text-sm font-medium">
                    Status
                  </label>
                  <Select
                    id="lead-status"
                    value={lead.status}
                    disabled={statusSaving}
                    onChange={(event) => void changeStatus(event.target.value)}
                    options={LEAD_STATUSES.map((value) => ({ value, label: LEAD_STATUS_LABELS[value] }))}
                  />
                </div>
                <dl className="divide-y divide-border">
                  <DetailRow label="Contact person">{lead.name || null}</DetailRow>
                  <DetailRow label="Email">{lead.contact.email ? <a href={`mailto:${lead.contact.email}`} className="text-primary hover:underline">{lead.contact.email}</a> : null}</DetailRow>
                  <DetailRow label="Phone">{lead.contact.phone ? <span className="tabular-nums">{lead.contact.phone}</span> : null}</DetailRow>
                  <DetailRow label="Website">
                    {lead.contact.website ? (
                      <a href={lead.contact.website} target="_blank" rel="noopener noreferrer nofollow" className="text-primary hover:underline">
                        {lead.contact.website.replace(/^https?:\/\//, "")}
                      </a>
                    ) : null}
                  </DetailRow>
                  <DetailRow label="Contact eligibility">
                    <EligibilityBadge eligibility={lead.contactEligibility} />
                  </DetailRow>
                  <DetailRow label="Industry">{lead.industry ?? null}</DetailRow>
                  <DetailRow label="Address">{location || null}</DetailRow>
                  <DetailRow label="Lead source">{LEAD_SOURCE_LABELS[lead.source]}</DetailRow>
                  <DetailRow label="Priority">
                    <PriorityBadge priority={lead.priority} />
                  </DetailRow>
                  <DetailRow label="Estimated value">{formatCurrency(lead.estimatedValue)}</DetailRow>
                  <DetailRow label="Recommended service">{lead.recommendedService ?? null}</DetailRow>
                  <DetailRow label="Tags">
                    {lead.tags.length > 0 ? (
                      <span className="flex flex-wrap gap-1">
                        {lead.tags.map((tag) => (
                          <span key={tag} className="rounded-md bg-muted px-1.5 py-0.5 text-xs">
                            {tag}
                          </span>
                        ))}
                      </span>
                    ) : null}
                  </DetailRow>
                  <DetailRow label="Created">{formatDate(lead.createdAt, "MMM d, yyyy h:mm a")}</DetailRow>
                  <DetailRow label="Last contacted">{lead.lastContactedAt ? formatDate(lead.lastContactedAt, "MMM d, yyyy h:mm a") : null}</DetailRow>
                  <DetailRow label="Next follow-up">
                    {lead.nextFollowUpAt ? (
                      <span className={cn(Date.parse(lead.nextFollowUpAt) < now && "font-medium text-danger")}>{formatDate(lead.nextFollowUpAt, "MMM d, yyyy h:mm a")}</span>
                    ) : null}
                  </DetailRow>
                  {lead.convertedClientId && (
                    <DetailRow label="Client">
                      <Link href="/clients" className="text-primary hover:underline">
                        View in clients
                      </Link>
                    </DetailRow>
                  )}
                </dl>
                {lead.notes && (
                  <div className="mt-3 rounded-lg bg-muted/50 p-3">
                    <p className="text-xs font-medium text-muted-foreground">Notes</p>
                    <p className="mt-1 text-sm whitespace-pre-line">{lead.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <ScoreBreakdownCard lead={lead} onApply={(score) => void applyScore(score)} applying={statusSaving} />
          </div>
        </div>
      </div>

      <LeadFormModal key={`${lead.id}-${lead.updatedAt}`} open={modal === "edit"} onOpenChange={(open) => setModal(open ? "edit" : null)} lead={lead} />
      <ConfirmDialog
        open={modal === "delete"}
        onOpenChange={(open) => setModal(open ? "delete" : null)}
        title={`Delete ${lead.company}?`}
        description="This removes the lead permanently. Its activity history, proposals and audits are kept for your records."
        confirmLabel="Delete lead"
        onConfirm={async () => {
          const result = await removeLeads([lead.id]);
          if (!result.ok) return void toast.error(result.error.message);
          toast.success(`Deleted ${lead.company}`);
          router.push("/leads");
        }}
      />
      {!outreachBlock && (
        <>
          {lead.contact.email && <ComposeEmailModal open={modal === "email"} onOpenChange={(open) => setModal(open ? "email" : null)} lead={lead} onLog={actions.logEmail} />}
          <FollowUpModal open={modal === "follow_up"} onOpenChange={(open) => setModal(open ? "follow_up" : null)} lead={lead} onSchedule={actions.scheduleFollowUp} />
          <MeetingModal open={modal === "meeting"} onOpenChange={(open) => setModal(open ? "meeting" : null)} lead={lead} onSchedule={actions.scheduleMeeting} />
        </>
      )}
      {!lead.convertedClientId && <ConvertLeadModal open={modal === "convert"} onOpenChange={(open) => setModal(open ? "convert" : null)} lead={lead} onConvert={actions.convert} />}
    </>
  );
}
