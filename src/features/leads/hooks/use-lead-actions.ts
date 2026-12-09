"use client";

import { useState } from "react";
import { toast } from "sonner";
import { clientsService } from "@/features/clients";
import { meetingsService } from "@/features/meetings";
import { proposalsService } from "@/features/proposals";
import { websiteAuditsService } from "@/features/website-audits";
import { formatDate } from "@/lib/utils";
import { useActivityStore } from "@/store/activity.store";
import { useLeadStore } from "@/store/leads.store";
import type { Client, EntityId, Lead } from "@/types";
import type { EmailValues, FollowUpValues, MeetingValues } from "../schemas/lead.schema";
import { advanceStatus } from "../services/lead-filters";
import { getOutreachBlock, type OutreachAction } from "../services/lead-outreach";

export type LeadActionId = OutreachAction | "run_audit" | "convert" | "add_note";

/**
 * Quick actions for a lead. Every outreach action re-checks the Do-not-contact
 * guard here, so a stale button can never contact a blocked lead.
 */
export function useLeadActions(lead: Lead | undefined, onRelatedChange?: () => void) {
  const updateLead = useLeadStore((state) => state.updateLead);
  const log = useActivityStore((state) => state.log);
  const [pending, setPending] = useState<LeadActionId | null>(null);

  async function run<T>(id: LeadActionId, task: (current: Lead) => Promise<T | null>): Promise<T | null> {
    if (!lead) return null;
    setPending(id);
    try {
      return await task(lead);
    } finally {
      setPending(null);
    }
  }

  function guard(current: Lead, action: OutreachAction): boolean {
    const block = getOutreachBlock(current, action);
    if (block) toast.error(block);
    return block === null;
  }

  const related = (id: EntityId) => ({ type: "lead" as const, id });

  return {
    pending,

    addNote: (text: string) =>
      run("add_note", async (current) => {
        const result = await log({ type: "note", title: "Note added", description: text, related: related(current.id) });
        if (!result.ok) toast.error(result.error.message);
        return result.ok ? result.data : null;
      }),

    runAudit: () =>
      run("run_audit", async (current) => {
        const url = current.contact.website;
        if (!url) {
          toast.error("Add a website to this lead before running an audit.");
          return null;
        }
        const result = await websiteAuditsService.run(url, current.id);
        if (!result.ok) {
          toast.error(result.error.message);
          return null;
        }
        void log({ type: "website_audit", title: `Website audit completed${result.data.simulated ? " (simulated)" : ""}`, description: result.data.summary, related: related(current.id) });
        toast.success("Website audit completed", { description: result.data.simulated ? "Simulated in demo mode: no request was made to the site." : undefined });
        onRelatedChange?.();
        return result.data;
      }),

    generateProposal: () =>
      run("generate_proposal", async (current) => {
        if (!guard(current, "generate_proposal")) return null;
        const service = current.recommendedService ?? current.serviceInterest[0] ?? "Website project";
        const result = await proposalsService.create({ title: `${service} for ${current.company}`, leadId: current.id, status: "draft", value: current.estimatedValue });
        if (!result.ok) {
          toast.error(result.error.message);
          return null;
        }
        void log({ type: "proposal", title: "Proposal draft created", description: result.data.title, related: related(current.id) });
        const status = advanceStatus(current.status, "proposal_ready");
        if (status !== current.status) await updateLead(current.id, { status });
        toast.success("Proposal draft created", { description: "Created from a template. Review it before sending." });
        onRelatedChange?.();
        return result.data;
      }),

    logEmail: (values: EmailValues) =>
      run("compose_email", async (current) => {
        if (!guard(current, "compose_email")) return null;
        const now = new Date().toISOString();
        const result = await updateLead(
          current.id,
          { lastContactedAt: now, status: advanceStatus(current.status, "contacted") },
          { type: "email", title: `Email: ${values.subject}`, description: values.body.slice(0, 280) },
        );
        if (!result.ok) {
          toast.error(result.error.message);
          return null;
        }
        toast.success("Email logged to contact history");
        return result.data;
      }),

    scheduleFollowUp: (values: FollowUpValues) =>
      run("schedule_follow_up", async (current) => {
        if (!guard(current, "schedule_follow_up")) return null;
        const dueAt = new Date(values.dueAt).toISOString();
        const result = await updateLead(current.id, { nextFollowUpAt: dueAt }, { type: "follow_up", title: `Follow-up scheduled for ${formatDate(dueAt, "MMM d, h:mm a")}`, description: values.note || undefined });
        if (!result.ok) {
          toast.error(result.error.message);
          return null;
        }
        toast.success("Follow-up scheduled");
        return result.data;
      }),

    scheduleMeeting: (values: MeetingValues) =>
      run("schedule_meeting", async (current) => {
        if (!guard(current, "schedule_meeting")) return null;
        const startAt = new Date(values.startAt).toISOString();
        const result = await meetingsService.create({
          ...values,
          startAt,
          attendeeName: current.name || current.company,
          company: current.company,
          related: related(current.id),
        });
        if (!result.ok) {
          toast.error(result.error.message);
          return null;
        }
        await updateLead(
          current.id,
          { status: advanceStatus(current.status, "meeting_scheduled") },
          { type: "meeting", title: `Meeting scheduled: ${values.title}`, description: formatDate(startAt, "EEE, MMM d · h:mm a") },
        );
        toast.success("Meeting scheduled");
        onRelatedChange?.();
        return result.data;
      }),

    /** Create a client from the lead, or link to `existingClient` when it is the same business. */
    convert: (existingClient?: Client) =>
      run("convert", async (current) => {
        if (current.convertedClientId) {
          toast.info("This lead is already converted.");
          return null;
        }
        let client = existingClient;
        if (!client) {
          const result = await clientsService.create({
            name: current.name || current.company,
            company: current.company,
            contact: current.contact,
            address: { street: current.address?.street, city: current.address?.city, state: current.address?.state, country: current.address?.country ?? "Unknown" },
            status: "active",
            industry: current.industry ?? "Other",
            lifetimeValue: { amount: 0, currency: current.estimatedValue.currency },
            notes: current.notes,
            tags: current.tags,
          });
          if (!result.ok) {
            toast.error(result.error.message);
            return null;
          }
          client = result.data;
        }
        const updated = await updateLead(
          current.id,
          { status: "converted", convertedClientId: client.id, nextFollowUpAt: undefined },
          { type: "converted", title: existingClient ? `Linked to existing client ${client.company}` : `Converted to client ${client.company}` },
        );
        if (!updated.ok) {
          toast.error(updated.error.message);
          return null;
        }
        toast.success(existingClient ? "Lead linked to existing client" : "Lead converted to client");
        return client;
      }),
  };
}
