import { CircleCheck, CircleHelp, Copy, Unplug } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { WebsiteVerificationStatus } from "@/types";
import { WEBSITE_STATUS_LABELS, WEBSITE_STATUS_TONES } from "../constants";
import type { DuplicateMatch } from "../types";

const STATUS_ICONS = { verified: CircleCheck, unverified: CircleHelp, unreachable: Unplug } as const;

export function websiteStatusText(status: WebsiteVerificationStatus, hasWebsite: boolean): string {
  return hasWebsite ? WEBSITE_STATUS_LABELS[status] : "Not listed · unverified";
}

export function WebsiteStatusBadge({ status, hasWebsite }: { status: WebsiteVerificationStatus; hasWebsite: boolean }) {
  const Icon = STATUS_ICONS[status];
  const title = !hasWebsite
    ? "The source lists no website. The business may still have one; verify before outreach."
    : status === "verified"
      ? "A website check reached this site (simulated in demo mode)."
      : status === "unreachable"
        ? "A website is listed but the check got no response (simulated in demo mode)."
        : "A website is listed but could not be verified.";
  return (
    <Badge tone={WEBSITE_STATUS_TONES[status]} size="sm" title={title}>
      <Icon className="size-3" aria-hidden="true" />
      {websiteStatusText(status, hasWebsite)}
    </Badge>
  );
}

export function scoreTone(score: number) {
  if (score >= 75) return "success" as const;
  if (score >= 55) return "primary" as const;
  return "neutral" as const;
}

export function ScoreBadge({ score, className }: { score: number; className?: string }) {
  return (
    <Badge tone={scoreTone(score)} className={cn("tabular-nums", className)} aria-label={`Lead score ${score} out of 100`}>
      {score}
    </Badge>
  );
}

/** Score as a small horizontal meter (text value is always shown alongside). */
export function ScoreMeter({ score }: { score: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted" aria-hidden="true">
        <div className="h-full rounded-full bg-primary" style={{ width: `${score}%` }} />
      </div>
      <span className="text-sm font-medium tabular-nums">{score}</span>
    </div>
  );
}

export function DuplicateBadge({ duplicate }: { duplicate: DuplicateMatch }) {
  const saved = duplicate.kind === "lead" && duplicate.sameRecord;
  const title = duplicate.kind === "lead" ? `Matches saved lead “${duplicate.name}”: ${duplicate.reason}` : `Matches “${duplicate.name}” in these results: ${duplicate.reason}`;
  return (
    <Badge tone={saved ? "success" : "warning"} size="sm" title={title}>
      {saved ? <CircleCheck className="size-3" aria-hidden="true" /> : <Copy className="size-3" aria-hidden="true" />}
      {saved ? "Saved" : "Possible duplicate"}
    </Badge>
  );
}
