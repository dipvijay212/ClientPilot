import { CLOSED_LEAD_STATUSES, LEAD_PIPELINE } from "@/config";
import type { ContactEligibility, Lead, LeadSource, LeadStatus, Priority, SortDirection } from "@/types";

export interface LeadFilters {
  search: string;
  status: LeadStatus | "all" | "open" | "closed";
  source: LeadSource | "all";
  priority: Priority | "all";
  eligibility: ContactEligibility | "all";
  industry: string;
  city: string;
  tag: string;
  score: "all" | "80" | "60" | "40" | "below40";
  followUp: "all" | "overdue" | "week" | "none";
  created: "all" | "7" | "30" | "90";
}

export const DEFAULT_LEAD_FILTERS: LeadFilters = {
  search: "",
  status: "all",
  source: "all",
  priority: "all",
  eligibility: "all",
  industry: "",
  city: "",
  tag: "",
  score: "all",
  followUp: "all",
  created: "all",
};

/** Number of active filters, excluding search. */
export function countActiveFilters(filters: LeadFilters): number {
  return (Object.keys(DEFAULT_LEAD_FILTERS) as (keyof LeadFilters)[]).filter((key) => key !== "search" && filters[key] !== DEFAULT_LEAD_FILTERS[key]).length;
}

const DAY = 86_400_000;

export function applyLeadFilters(leads: readonly Lead[], filters: LeadFilters, now: Date = new Date()): Lead[] {
  const query = filters.search.trim().toLowerCase();
  const nowMs = now.getTime();
  return leads.filter((lead) => {
    if (query) {
      const haystack = [
        lead.company,
        lead.name,
        lead.contact.email,
        lead.contact.phone,
        lead.contact.website,
        lead.address?.city,
        lead.address?.country,
        lead.industry,
        lead.recommendedService,
        lead.notes,
        ...lead.tags,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    if (filters.status === "open" && CLOSED_LEAD_STATUSES.includes(lead.status)) return false;
    if (filters.status === "closed" && !CLOSED_LEAD_STATUSES.includes(lead.status)) return false;
    if (filters.status !== "all" && filters.status !== "open" && filters.status !== "closed" && lead.status !== filters.status) return false;
    if (filters.source !== "all" && lead.source !== filters.source) return false;
    if (filters.priority !== "all" && lead.priority !== filters.priority) return false;
    if (filters.eligibility !== "all" && lead.contactEligibility !== filters.eligibility) return false;
    if (filters.industry && lead.industry !== filters.industry) return false;
    if (filters.city && lead.address?.city !== filters.city) return false;
    if (filters.tag && !lead.tags.some((tag) => tag.toLowerCase() === filters.tag.toLowerCase())) return false;
    if (filters.score === "below40" && lead.score >= 40) return false;
    if (filters.score !== "all" && filters.score !== "below40" && lead.score < Number(filters.score)) return false;
    if (filters.followUp !== "all") {
      const due = lead.nextFollowUpAt ? Date.parse(lead.nextFollowUpAt) : null;
      if (filters.followUp === "none" && due !== null) return false;
      if (filters.followUp === "overdue" && (due === null || due >= nowMs)) return false;
      if (filters.followUp === "week" && (due === null || due < nowMs || due > nowMs + 7 * DAY)) return false;
    }
    if (filters.created !== "all" && Date.parse(lead.createdAt) < nowMs - Number(filters.created) * DAY) return false;
    return true;
  });
}

const PRIORITY_RANK: Record<Priority, number> = { low: 0, medium: 1, high: 2, urgent: 3 };

function statusRank(status: LeadStatus): number {
  const index = LEAD_PIPELINE.indexOf(status);
  return index === -1 ? LEAD_PIPELINE.length + CLOSED_LEAD_STATUSES.indexOf(status) : index;
}

export const LEAD_SORT_VALUES: Record<string, (lead: Lead) => string | number | null> = {
  company: (lead) => lead.company.toLowerCase(),
  status: (lead) => statusRank(lead.status),
  score: (lead) => lead.score,
  priority: (lead) => PRIORITY_RANK[lead.priority],
  value: (lead) => lead.estimatedValue.amount,
  followUp: (lead) => lead.nextFollowUpAt ?? null,
  lastContacted: (lead) => lead.lastContactedAt ?? null,
  created: (lead) => lead.createdAt,
};

/** Sort with empty values last regardless of direction. */
export function sortLeads(leads: readonly Lead[], sort: { columnId: string; direction: SortDirection } | null): Lead[] {
  const getValue = sort ? LEAD_SORT_VALUES[sort.columnId] : undefined;
  if (!sort || !getValue) return [...leads];
  const direction = sort.direction === "asc" ? 1 : -1;
  return [...leads].sort((a, b) => {
    const left = getValue(a);
    const right = getValue(b);
    if (left === right) return a.company.localeCompare(b.company);
    if (left === null) return 1;
    if (right === null) return -1;
    const result = typeof left === "number" && typeof right === "number" ? left - right : String(left).localeCompare(String(right));
    return result * direction;
  });
}

/** Move forward in the pipeline only; never reopen or demote a lead. */
export function advanceStatus(current: LeadStatus, target: LeadStatus): LeadStatus {
  const from = LEAD_PIPELINE.indexOf(current);
  const to = LEAD_PIPELINE.indexOf(target);
  return from !== -1 && to > from && current !== "converted" ? target : current;
}
