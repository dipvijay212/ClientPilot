import { Ban, CircleCheck, CircleHelp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CONTACT_ELIGIBILITY_LABELS, LEAD_STATUS_LABELS, PRIORITY_LABELS } from "@/config";
import { cn } from "@/lib/utils";
import type { ContactEligibility, LeadStatus, Priority } from "@/types";
import { ELIGIBILITY_TONES, LEAD_STATUS_TONES, PRIORITY_TONES } from "../constants";

export function LeadStatusBadge({ status, className }: { status: LeadStatus; className?: string }) {
  return (
    <Badge tone={LEAD_STATUS_TONES[status]} dot className={className}>
      {LEAD_STATUS_LABELS[status]}
    </Badge>
  );
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <Badge tone={PRIORITY_TONES[priority]} size="sm">
      {PRIORITY_LABELS[priority]}
    </Badge>
  );
}

const ELIGIBILITY_ICONS = { eligible: CircleCheck, needs_review: CircleHelp, not_eligible: Ban } as const;

export function EligibilityBadge({ eligibility, compact }: { eligibility: ContactEligibility; compact?: boolean }) {
  const Icon = ELIGIBILITY_ICONS[eligibility];
  const label = CONTACT_ELIGIBILITY_LABELS[eligibility];
  return (
    <Badge tone={ELIGIBILITY_TONES[eligibility]} size="sm" title={`Contact eligibility: ${label}`}>
      <Icon className="size-3" aria-hidden="true" />
      {compact ? <span className="sr-only">{label}</span> : label}
    </Badge>
  );
}

export function ScoreValue({ score, className }: { score: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span className="h-1.5 w-12 overflow-hidden rounded-full bg-muted" aria-hidden="true">
        <span className="block h-full rounded-full bg-primary" style={{ width: `${score}%` }} />
      </span>
      <span className="font-medium tabular-nums">{score}</span>
    </span>
  );
}
