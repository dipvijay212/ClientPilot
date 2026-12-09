import type { Lead } from "@/types";

export type OutreachAction = "compose_email" | "schedule_follow_up" | "schedule_meeting" | "generate_proposal";

export const OUTREACH_ACTION_LABELS: Record<OutreachAction, string> = {
  compose_email: "Compose email",
  schedule_follow_up: "Schedule follow-up",
  schedule_meeting: "Schedule meeting",
  generate_proposal: "Generate proposal",
};

/**
 * Why an outreach action is not allowed for this lead, or null when it is.
 * "Do not contact" (status or eligibility) blocks every outreach action.
 */
export function getOutreachBlock(lead: Pick<Lead, "status" | "contactEligibility" | "contact">, action?: OutreachAction): string | null {
  if (lead.status === "do_not_contact") return "This lead is marked Do not contact. Outreach is disabled.";
  if (lead.contactEligibility === "not_eligible") return "Contact eligibility is Not eligible. Outreach is disabled.";
  if (action === "compose_email" && !lead.contact.email) return "This lead has no email address.";
  return null;
}

export const canContact = (lead: Pick<Lead, "status" | "contactEligibility" | "contact">): boolean => getOutreachBlock(lead) === null;
