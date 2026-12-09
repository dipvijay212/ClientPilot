"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Alert } from "@/components/ui/alert";
import { Button, buttonStyles } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { clientsService } from "@/features/clients";
import type { Client, Lead } from "@/types";
import { emailSchema, followUpSchema, meetingSchema, type EmailValues, type FollowUpValues, type MeetingValues } from "../schemas/lead.schema";
import { matchReason } from "../services/lead-duplicates";
import { toLocalInput } from "../services/lead-form";

interface BaseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lead: Lead;
}

/** Default date for scheduling: tomorrow 10:00 local. Called from event handlers/effects only. */
function tomorrowAtTen(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setHours(10, 0, 0, 0);
  return toLocalInput(date.toISOString());
}

// ------------------------------------------------------------------ Compose email
export function ComposeEmailModal({ open, onOpenChange, lead, onLog }: BaseModalProps & { onLog: (values: EmailValues) => Promise<unknown> }) {
  const greeting = lead.name ? `Hi ${lead.name.split(" ")[0]},` : "Hello,";
  const defaults: EmailValues = {
    subject: `${lead.recommendedService ?? "A quick idea"} for ${lead.company}`,
    body: `${greeting}\n\nI came across ${lead.company} and had a few ideas for ${lead.recommendedService?.toLowerCase() ?? "your website"}.\n\nWould you be open to a short call this week?\n\nBest regards`,
  };
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EmailValues>({ resolver: zodResolver(emailSchema), defaultValues: defaults });
  const [subject, body] = useWatch({ control, name: ["subject", "body"] });
  const mailto = `mailto:${encodeURIComponent(lead.contact.email ?? "")}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  const close = (next: boolean) => {
    onOpenChange(next);
    if (!next) reset(defaults);
  };

  return (
    <Modal
      open={open}
      onOpenChange={close}
      size="lg"
      title="Compose email"
      description={`To ${lead.contact.email ?? "—"}`}
      footer={
        <>
          <a href={mailto} className={buttonStyles({ variant: "outline" })} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="size-4" aria-hidden="true" />
            Open in email app
          </a>
          <Button type="submit" form="compose-email-form" loading={isSubmitting}>
            Log as sent
          </Button>
        </>
      }
    >
      <form
        id="compose-email-form"
        noValidate
        className="flex flex-col gap-4"
        onSubmit={handleSubmit(async (values) => {
          if (await onLog(values)) close(false);
        })}
      >
        <Alert tone="info">Email sending is not connected yet. Send the message from your email app, then log it here so it appears in the contact history.</Alert>
        <FormField id="email-subject" label="Subject" required error={errors.subject?.message}>
          <Input id="email-subject" invalid={Boolean(errors.subject)} aria-describedby={errors.subject ? "email-subject-description" : undefined} data-autofocus {...register("subject")} />
        </FormField>
        <FormField id="email-body" label="Message" required error={errors.body?.message}>
          <Textarea id="email-body" rows={9} invalid={Boolean(errors.body)} aria-describedby={errors.body ? "email-body-description" : undefined} {...register("body")} />
        </FormField>
      </form>
    </Modal>
  );
}

// ------------------------------------------------------------------ Follow-up
export function FollowUpModal({ open, onOpenChange, lead, onSchedule }: BaseModalProps & { onSchedule: (values: FollowUpValues) => Promise<unknown> }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FollowUpValues>({ resolver: zodResolver(followUpSchema), defaultValues: { dueAt: toLocalInput(lead.nextFollowUpAt), note: "" } });

  useEffect(() => {
    if (open && !lead.nextFollowUpAt) reset({ dueAt: tomorrowAtTen(), note: "" });
  }, [open, lead.nextFollowUpAt, reset]);

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      size="sm"
      title="Schedule follow-up"
      description={lead.nextFollowUpAt ? "This replaces the current follow-up date." : undefined}
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="follow-up-form" loading={isSubmitting}>
            Schedule
          </Button>
        </>
      }
    >
      <form
        id="follow-up-form"
        noValidate
        className="flex flex-col gap-4"
        onSubmit={handleSubmit(async (values) => {
          if (await onSchedule(values)) onOpenChange(false);
        })}
      >
        <FormField id="follow-up-at" label="Follow up on" required error={errors.dueAt?.message}>
          <Input id="follow-up-at" type="datetime-local" invalid={Boolean(errors.dueAt)} aria-describedby={errors.dueAt ? "follow-up-at-description" : undefined} data-autofocus {...register("dueAt")} />
        </FormField>
        <FormField id="follow-up-note" label="Note" error={errors.note?.message}>
          <Textarea id="follow-up-note" rows={2} placeholder="What to follow up on" {...register("note")} />
        </FormField>
      </form>
    </Modal>
  );
}

// ------------------------------------------------------------------ Meeting
export function MeetingModal({ open, onOpenChange, lead, onSchedule }: BaseModalProps & { onSchedule: (values: MeetingValues) => Promise<unknown> }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<MeetingValues>({
    resolver: zodResolver(meetingSchema),
    defaultValues: { title: `Discovery call — ${lead.company}`, type: "discovery", startAt: "", durationMinutes: 30, location: "google_meet" },
  });

  useEffect(() => {
    if (open) reset({ title: `Discovery call — ${lead.company}`, type: "discovery", startAt: tomorrowAtTen(), durationMinutes: 30, location: "google_meet" });
  }, [open, lead.company, reset]);

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Schedule meeting"
      description="Adds the meeting to Meetings. Calendar invites are not sent in demo mode."
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="meeting-form" loading={isSubmitting}>
            Schedule meeting
          </Button>
        </>
      }
    >
      <form
        id="meeting-form"
        noValidate
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={handleSubmit(async (values) => {
          if (await onSchedule(values)) onOpenChange(false);
        })}
      >
        <FormField id="mtg-title" label="Title" required error={errors.title?.message} className="sm:col-span-2">
          <Input id="mtg-title" invalid={Boolean(errors.title)} aria-describedby={errors.title ? "mtg-title-description" : undefined} data-autofocus {...register("title")} />
        </FormField>
        <FormField id="mtg-start" label="Date and time" required error={errors.startAt?.message}>
          <Input id="mtg-start" type="datetime-local" invalid={Boolean(errors.startAt)} aria-describedby={errors.startAt ? "mtg-start-description" : undefined} {...register("startAt")} />
        </FormField>
        <FormField id="mtg-duration" label="Duration">
          <Select
            id="mtg-duration"
            options={[15, 30, 45, 60, 90].map((minutes) => ({ value: String(minutes), label: `${minutes} minutes` }))}
            {...register("durationMinutes", { setValueAs: (value: string | number) => Number(value) })}
          />
        </FormField>
        <FormField id="mtg-type" label="Type">
          <Select
            id="mtg-type"
            options={[
              { value: "discovery", label: "Discovery call" },
              { value: "proposal_review", label: "Proposal walkthrough" },
              { value: "check_in", label: "Check-in" },
              { value: "project_review", label: "Project review" },
            ]}
            {...register("type")}
          />
        </FormField>
        <FormField id="mtg-location" label="Location">
          <Select
            id="mtg-location"
            options={[
              { value: "google_meet", label: "Google Meet" },
              { value: "zoom", label: "Zoom" },
              { value: "phone", label: "Phone" },
              { value: "in_person", label: "In person" },
            ]}
            {...register("location")}
          />
        </FormField>
      </form>
    </Modal>
  );
}

// ------------------------------------------------------------------ Convert to client
export function ConvertLeadModal({ open, onOpenChange, lead, onConvert }: BaseModalProps & { onConvert: (existing?: Client) => Promise<unknown> }) {
  const [match, setMatch] = useState<{ client: Client; reason: string } | null>(null);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState<"new" | "link" | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    void Promise.resolve()
      .then(() => {
        if (active) setChecking(true);
        return clientsService.getAll();
      })
      .then((result) => {
        if (!active) return;
        setChecking(false);
        if (!result.ok) return;
        const candidate = { name: lead.company, city: lead.address?.city, website: lead.contact.website, email: lead.contact.email, phone: lead.contact.phone };
        for (const client of result.data) {
          const reason = matchReason(candidate, { name: client.company, city: client.address.city, website: client.contact.website, email: client.contact.email, phone: client.contact.phone });
          if (reason) return setMatch({ client, reason });
        }
        setMatch(null);
      });
    return () => {
      active = false;
    };
  }, [open, lead]);

  const submit = async (mode: "new" | "link") => {
    setSubmitting(mode);
    const result = await onConvert(mode === "link" ? match?.client : undefined);
    setSubmitting(null);
    if (result) onOpenChange(false);
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={`Convert ${lead.company} to a client?`}
      description="The lead is marked Converted and a client record is created with its contact details."
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          {match && (
            <Button variant="secondary" onClick={() => void submit("link")} loading={submitting === "link"} disabled={submitting !== null}>
              Link to {match.client.company}
            </Button>
          )}
          <Button onClick={() => void submit("new")} loading={submitting === "new"} disabled={checking || submitting !== null} data-autofocus>
            Create new client
          </Button>
        </>
      }
    >
      {checking ? (
        <p className="text-sm text-muted-foreground">Checking for an existing client…</p>
      ) : match ? (
        <Alert tone="warning" title="A matching client already exists">
          “{match.client.company}”: {match.reason.toLowerCase()}. Link the lead to it to avoid a duplicate client.
        </Alert>
      ) : (
        <p className="text-sm text-muted-foreground">No existing client matches this lead.</p>
      )}
    </Modal>
  );
}
