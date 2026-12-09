import type { BusinessCategory, TargetService, WebsiteQuality, WebsiteVerificationStatus } from "@/types";
import { CATEGORY_LABELS, SERVICE_LABELS } from "../constants";
import type { ScoreFactor } from "../types";

/** Categories that usually benefit from booking, inventory or management software. */
const SOFTWARE_CATEGORIES: ReadonlySet<BusinessCategory> = new Set([
  "manufacturer",
  "wholesaler",
  "hotel",
  "clinic",
  "education",
  "real_estate",
]);

/** How much an online presence tends to matter for the category (demo heuristic). */
const CATEGORY_POINTS: Record<BusinessCategory, number> = {
  textile_saree: 12,
  restaurant: 10,
  hotel: 14,
  real_estate: 14,
  clinic: 12,
  manufacturer: 13,
  wholesaler: 11,
  retail: 8,
  jewellery: 13,
  education: 12,
  local_service: 9,
};

export interface ScoringInput {
  category: BusinessCategory;
  hasWebsite: boolean;
  websiteStatus: WebsiteVerificationStatus;
  websiteQuality: WebsiteQuality;
  hasEmail: boolean;
  hasPhone: boolean;
}

export interface ScoringOutput {
  score: number;
  factors: ScoreFactor[];
  serviceFit: TargetService[];
  recommendedService: TargetService;
  reason: string;
}

function websiteFactor({ hasWebsite, websiteStatus, websiteQuality }: ScoringInput): ScoreFactor {
  if (!hasWebsite) return { label: "No website listed in the source (it may still exist; unverified)", points: 20 };
  if (websiteStatus === "unreachable") return { label: "Listed website did not respond to the check", points: 18 };
  if (websiteStatus === "unverified") return { label: "Website listed but not verified", points: 10 };
  if (websiteQuality === "poor") return { label: "Website quality looks poor", points: 25 };
  if (websiteQuality === "needs_improvement") return { label: "Website needs improvement", points: 15 };
  return { label: "Website already in good shape", points: 3 };
}

function serviceFitFor(input: ScoringInput): TargetService[] {
  const fit: TargetService[] = [];
  if (!input.hasWebsite) fit.push("website_development", "seo");
  else if (input.websiteStatus === "unreachable") fit.push("website_redesign", "website_development");
  else if (input.websiteStatus === "unverified") fit.push("website_redesign", "seo");
  else if (input.websiteQuality === "poor") fit.push("website_redesign", "seo");
  else if (input.websiteQuality === "needs_improvement") fit.push("seo", "website_redesign");
  else fit.push("seo");

  if (SOFTWARE_CATEGORIES.has(input.category)) {
    const strongWebsite = input.websiteStatus === "verified" && input.websiteQuality === "good";
    if (strongWebsite) fit.unshift("custom_software");
    else fit.push("custom_software");
  }
  return fit;
}

function reasonFor(input: ScoringInput, service: TargetService): string {
  const category = CATEGORY_LABELS[input.category].toLowerCase();
  switch (service) {
    case "website_development":
      return input.hasWebsite
        ? "The listed website did not respond; a new site may be needed. Confirm before outreach."
        : "No website is listed in the source data. Confirm the business has no site before pitching a new one.";
    case "website_redesign":
      return input.websiteStatus === "verified"
        ? "The website is live but its quality is poor; a redesign could improve trust and enquiries."
        : "A website is listed but could not be confirmed; review it before offering a redesign.";
    case "seo":
      return input.hasWebsite
        ? "The website could rank better locally with on-page SEO and a complete business profile."
        : "Local search visibility is the next step once a website exists.";
    case "custom_software":
      return `Many ${category} run on spreadsheets; a management system (bookings, stock or records) is a natural upsell.`;
  }
}

/**
 * Deterministic, explainable demo scoring. Every point comes from a named
 * factor so the UI can show why a business scored the way it did.
 */
export function scoreBusiness(input: ScoringInput, target: TargetService | "any" = "any"): ScoringOutput {
  const serviceFit = serviceFitFor(input);
  const factors: ScoreFactor[] = [
    { label: "Base score", points: 25 },
    { label: `${CATEGORY_LABELS[input.category]} rely on being found online`, points: CATEGORY_POINTS[input.category] },
    websiteFactor(input),
  ];
  if (input.hasEmail) factors.push({ label: "Public business email available", points: 12 });
  if (input.hasPhone) factors.push({ label: "Business phone available", points: 8 });
  if (!input.hasEmail && !input.hasPhone) factors.push({ label: "No public contact details", points: -10 });

  const recommendedService = target !== "any" && serviceFit.includes(target) ? target : (serviceFit[0] ?? "seo");
  if (target !== "any" && serviceFit.includes(target)) {
    factors.push({ label: `Good fit for ${SERVICE_LABELS[target].toLowerCase()}`, points: 10 });
  }

  const total = factors.reduce((sum, factor) => sum + factor.points, 0);
  return {
    score: Math.max(0, Math.min(100, total)),
    factors,
    serviceFit,
    recommendedService,
    reason: reasonFor(input, recommendedService),
  };
}
