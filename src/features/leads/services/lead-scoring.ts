import type { Lead, LeadStatus, Priority } from "@/types";

export interface LeadScoreFactor {
  label: string;
  points: number;
}

export interface LeadScoreBreakdown {
  factors: LeadScoreFactor[];
  /** Score calculated from the lead's data (0–100). */
  calculated: number;
  /** Score stored on the lead. */
  stored: number;
  /** stored − calculated: signals not captured here (e.g. Lead Finder's website check, or a manual override). */
  adjustment: number;
}

const STATUS_POINTS: Partial<Record<LeadStatus, number>> = {
  qualified: 6,
  proposal_ready: 8,
  replied: 8,
  interested: 12,
  meeting_scheduled: 15,
  negotiation: 18,
  converted: 20,
  rejected: -20,
  inactive: -10,
  do_not_contact: -30,
};

const PRIORITY_POINTS: Record<Priority, number> = { low: 0, medium: 3, high: 6, urgent: 10 };

type ScoringFields = Pick<Lead, "contact" | "estimatedValue" | "status" | "priority" | "lastContactedAt" | "recommendedService">;

/** Explainable demo score: every point comes from a named factor. */
export function calculateLeadScore(lead: ScoringFields, now: Date = new Date()): { score: number; factors: LeadScoreFactor[] } {
  const factors: LeadScoreFactor[] = [{ label: "Base score", points: 20 }];
  if (lead.contact.email) factors.push({ label: "Public business email", points: 12 });
  if (lead.contact.phone) factors.push({ label: "Business phone", points: 8 });
  if (!lead.contact.email && !lead.contact.phone) factors.push({ label: "No contact details", points: -10 });
  if (lead.recommendedService) factors.push({ label: "Clear service opportunity", points: 5 });

  const value = lead.estimatedValue.amount;
  if (value >= 5000) factors.push({ label: "Estimated value ≥ 5,000", points: 15 });
  else if (value >= 2000) factors.push({ label: "Estimated value ≥ 2,000", points: 10 });
  else if (value >= 1000) factors.push({ label: "Estimated value ≥ 1,000", points: 5 });

  const statusPoints = STATUS_POINTS[lead.status];
  if (statusPoints) factors.push({ label: statusPoints > 0 ? "Engagement so far" : "Lead is closed or opted out", points: statusPoints });

  const priorityPoints = PRIORITY_POINTS[lead.priority];
  if (priorityPoints) factors.push({ label: `${lead.priority[0]?.toUpperCase()}${lead.priority.slice(1)} priority`, points: priorityPoints });

  if (lead.lastContactedAt && now.getTime() - Date.parse(lead.lastContactedAt) < 14 * 86_400_000) {
    factors.push({ label: "Contacted in the last 14 days", points: 5 });
  }

  const total = factors.reduce((sum, factor) => sum + factor.points, 0);
  return { score: Math.max(0, Math.min(100, total)), factors };
}

export function getLeadScoreBreakdown(lead: Lead, now?: Date): LeadScoreBreakdown {
  const { score, factors } = calculateLeadScore(lead, now);
  return { factors, calculated: score, stored: lead.score, adjustment: lead.score - score };
}
