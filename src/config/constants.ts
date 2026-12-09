import type { ContactEligibility, DealStage, InvoiceStatus, LeadSource, LeadStatus, Priority, ProjectStatus, TaskStatus } from "@/types";

/** Human-readable labels for enum-like domain values. */
export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  new: "New",
  researching: "Researching",
  qualified: "Qualified",
  proposal_ready: "Proposal ready",
  contacted: "Contacted",
  replied: "Replied",
  interested: "Interested",
  meeting_scheduled: "Meeting scheduled",
  negotiation: "Negotiation",
  converted: "Converted",
  rejected: "Rejected",
  inactive: "Inactive",
  do_not_contact: "Do not contact",
};

/** Forward pipeline order. Closed statuses sit outside it. */
export const LEAD_PIPELINE: readonly LeadStatus[] = [
  "new",
  "researching",
  "qualified",
  "proposal_ready",
  "contacted",
  "replied",
  "interested",
  "meeting_scheduled",
  "negotiation",
  "converted",
];

/** Statuses where the lead is no longer being worked. */
export const CLOSED_LEAD_STATUSES: readonly LeadStatus[] = ["converted", "rejected", "inactive", "do_not_contact"];

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};

export const CONTACT_ELIGIBILITY_LABELS: Record<ContactEligibility, string> = {
  eligible: "Eligible",
  needs_review: "Needs review",
  not_eligible: "Not eligible",
};

export const LEAD_SOURCE_LABELS: Record<LeadSource, string> = {
  referral: "Referral",
  linkedin: "LinkedIn",
  upwork: "Upwork",
  website: "Website",
  cold_outreach: "Cold outreach",
  lead_finder: "Lead Finder",
  csv_import: "CSV import",
  other: "Other",
};

export const DEAL_STAGE_LABELS: Record<DealStage, string> = {
  discovery: "Discovery",
  proposal: "Proposal",
  negotiation: "Negotiation",
  closed_won: "Closed won",
  closed_lost: "Closed lost",
};

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  planning: "Planning",
  in_progress: "In progress",
  review: "Review",
  completed: "Completed",
  on_hold: "On hold",
};

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  draft: "Draft",
  sent: "Sent",
  paid: "Paid",
  overdue: "Overdue",
  cancelled: "Cancelled",
};

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "To do",
  in_progress: "In progress",
  done: "Done",
};
