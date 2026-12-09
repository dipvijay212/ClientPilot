import type { BadgeTone } from "@/components/ui/badge";
import { LEAD_STATUS_LABELS } from "@/config";
import type { ContactEligibility, LeadStatus, Priority } from "@/types";

export const LEAD_STATUSES = Object.keys(LEAD_STATUS_LABELS) as LeadStatus[];

export const LEAD_STATUS_TONES: Record<LeadStatus, BadgeTone> = {
  new: "info",
  researching: "info",
  qualified: "primary",
  proposal_ready: "primary",
  contacted: "neutral",
  replied: "primary",
  interested: "primary",
  meeting_scheduled: "warning",
  negotiation: "warning",
  converted: "success",
  rejected: "danger",
  inactive: "neutral",
  do_not_contact: "danger",
};

export const PRIORITY_TONES: Record<Priority, BadgeTone> = {
  low: "neutral",
  medium: "info",
  high: "warning",
  urgent: "danger",
};

export const PRIORITIES: readonly Priority[] = ["low", "medium", "high", "urgent"];

export const ELIGIBILITY_TONES: Record<ContactEligibility, BadgeTone> = {
  eligible: "success",
  needs_review: "warning",
  not_eligible: "danger",
};

export const CONTACT_ELIGIBILITIES: readonly ContactEligibility[] = ["eligible", "needs_review", "not_eligible"];

export const CURRENCIES = ["USD", "EUR", "GBP", "INR", "AUD", "CAD"] as const;
