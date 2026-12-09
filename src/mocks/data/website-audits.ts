import type { WebsiteAudit, WebsiteAuditIssue, WebsiteAuditScores } from "@/types";
import { createRng } from "../factory";
import { hashString } from "./overpass";

const ISSUE_POOL: readonly WebsiteAuditIssue[] = [
  { severity: "high", title: "No mobile-friendly layout (viewport meta tag missing)" },
  { severity: "high", title: "Pages load slowly on mobile (large uncompressed images)" },
  { severity: "high", title: "No HTTPS redirect" },
  { severity: "medium", title: "Missing meta descriptions on key pages" },
  { severity: "medium", title: "No clear call to action above the fold" },
  { severity: "medium", title: "Contact form has no confirmation message" },
  { severity: "medium", title: "Images are missing alt text" },
  { severity: "medium", title: "No structured data for the local business" },
  { severity: "low", title: "Copyright year is out of date" },
  { severity: "low", title: "Favicon is missing" },
  { severity: "low", title: "Social links point to empty profiles" },
];

/**
 * Simulated website audit, deterministic per URL. It makes NO request to the
 * site: results are generated so the demo can show an audit history.
 */
export function simulateWebsiteAudit(url: string, salt = 0): Pick<WebsiteAudit, "scores" | "issues" | "summary" | "status"> {
  const rng = createRng(hashString(url) + salt);
  const scores: WebsiteAuditScores = {
    performance: rng.int(22, 92),
    seo: rng.int(30, 95),
    accessibility: rng.int(40, 96),
    bestPractices: rng.int(45, 98),
  };
  const issues = ISSUE_POOL.filter(() => rng.chance(0.4)).slice(0, 6);
  const average = Math.round((scores.performance + scores.seo + scores.accessibility + scores.bestPractices) / 4);
  const high = issues.filter((issue) => issue.severity === "high").length;
  const summary =
    average < 55
      ? `Weak overall (${average}/100) with ${high} high-severity issue${high === 1 ? "" : "s"}. Strong redesign opportunity.`
      : average < 75
        ? `Average (${average}/100). SEO and speed improvements would help.`
        : `Solid (${average}/100). Pitch ongoing SEO or new features rather than a rebuild.`;
  return { status: "completed", scores, issues, summary };
}

export const mockWebsiteAudits: WebsiteAudit[] = [
  {
    id: "aud_001",
    leadId: "led_001",
    url: "https://peakfit.example",
    ...simulateWebsiteAudit("https://peakfit.example"),
    simulated: true,
    createdAt: "2026-11-28T10:00:00.000Z",
    updatedAt: "2026-11-28T10:00:00.000Z",
  },
  {
    id: "aud_002",
    leadId: "led_002",
    url: "https://weberlaw.example",
    ...simulateWebsiteAudit("https://weberlaw.example"),
    simulated: true,
    createdAt: "2026-11-20T10:00:00.000Z",
    updatedAt: "2026-11-20T10:00:00.000Z",
  },
];
