import { createRepository, ok } from "@/services";
import type { ApiResult, CreateInput, Lead, LeadSource } from "@/types";
import { formatDate, toCsv } from "@/lib/utils";
import {
  CATEGORY_LABELS,
  PROVIDER_LABELS,
  SEARCH_HISTORY_LIMIT,
  SERVICE_ESTIMATES,
  SERVICE_LABELS,
  WEBSITE_QUALITY_LABELS,
  WEBSITE_STATUS_LABELS,
} from "../constants";
import type { ManualLeadValues } from "../schemas/lead-finder.schema";
import type { AnnotatedBusiness, DiscoveredBusiness, LeadFinderFilters, SavedLeadSearch, SearchHistoryEntry } from "../types";
import { scoreBusiness } from "./lead-scoring";

const savedSearches = createRepository<SavedLeadSearch>({ resource: "lead-finder-saved-searches", idPrefix: "lfs", seed: [] });
const history = createRepository<SearchHistoryEntry>({ resource: "lead-finder-history", idPrefix: "lfh", seed: [] });

const newestFirst = <T extends { createdAt: string }>(items: T[]) => [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

export const leadFinderService = {
  async listSavedSearches(): Promise<ApiResult<SavedLeadSearch[]>> {
    const result = await savedSearches.getAll();
    return result.ok ? ok(newestFirst(result.data)) : result;
  },
  saveSearch: (name: string, filters: LeadFinderFilters) => savedSearches.create({ name, filters }),
  deleteSavedSearch: (id: string) => savedSearches.remove(id),

  async listHistory(): Promise<ApiResult<SearchHistoryEntry[]>> {
    const result = await history.getAll();
    return result.ok ? ok(newestFirst(result.data)) : result;
  },

  /** Record a search run and trim history to the most recent entries. */
  async recordSearch(entry: Omit<SearchHistoryEntry, "id" | "createdAt" | "updatedAt">): Promise<ApiResult<SearchHistoryEntry>> {
    const created = await history.create(entry);
    if (!created.ok) return created;
    const all = await history.getAll();
    if (all.ok) {
      const stale = newestFirst(all.data).slice(SEARCH_HISTORY_LIMIT);
      await Promise.all(stale.map((item) => history.remove(item.id)));
    }
    return created;
  },
  deleteHistoryEntry: (id: string) => history.remove(id),
  async clearHistory(): Promise<ApiResult<{ removed: number }>> {
    const all = await history.getAll();
    if (!all.ok) return all;
    await Promise.all(all.data.map((item) => history.remove(item.id)));
    return ok({ removed: all.data.length });
  },
};

function priorityForScore(score: number): Lead["priority"] {
  if (score >= 85) return "urgent";
  if (score >= 70) return "high";
  if (score >= 45) return "medium";
  return "low";
}

/** Drop undefined/empty keys so optional contact fields are truly absent. */
function compactContact(contact: { email?: string; phone?: string; website?: string }) {
  return Object.fromEntries(Object.entries(contact).filter(([, value]) => Boolean(value))) as Lead["contact"];
}

/** Convert a discovered business into a new CRM lead. */
export function businessToLeadInput(business: DiscoveredBusiness): CreateInput<Lead> {
  const location = [business.location.street, business.location.postcode].filter(Boolean).join(", ");
  return {
    name: "",
    company: business.name,
    contact: compactContact({ email: business.email, phone: business.phone, website: business.website }),
    address: { street: business.location.street, city: business.location.city, state: business.location.state, country: business.location.country },
    industry: CATEGORY_LABELS[business.category],
    status: "new",
    source: "lead_finder",
    score: business.score,
    priority: priorityForScore(business.score),
    estimatedValue: { amount: SERVICE_ESTIMATES[business.recommendedService], currency: "USD" },
    recommendedService: SERVICE_LABELS[business.recommendedService],
    serviceInterest: [SERVICE_LABELS[business.recommendedService]],
    // Discovered data is unverified: review before outreach.
    contactEligibility: "needs_review",
    notes: [business.recommendationReason, location && `Address: ${location}`, `Source: ${PROVIDER_LABELS[business.provider]} ${business.externalId}`]
      .filter(Boolean)
      .join("\n"),
    tags: ["lead-finder", CATEGORY_LABELS[business.category]],
    discovery: {
      provider: business.provider,
      externalId: business.externalId,
      category: business.category,
      websiteStatus: business.websiteStatus,
      websiteQuality: business.websiteQuality,
      recommendedService: business.recommendedService,
      discoveredAt: business.discoveredAt,
    },
  };
}

/** Convert the manual "Add lead" form. Websites entered by hand are not checked, so they stay unverified. */
export function manualToLeadInput(values: ManualLeadValues, now: string): CreateInput<Lead> {
  const scoring = scoreBusiness({
    category: values.category,
    hasWebsite: Boolean(values.website),
    websiteStatus: "unverified",
    websiteQuality: "unknown",
    hasEmail: Boolean(values.email),
    hasPhone: Boolean(values.phone),
  });
  const source: LeadSource = "lead_finder";
  return {
    name: values.contactName,
    company: values.businessName,
    contact: compactContact({ email: values.email, phone: values.phone, website: values.website }),
    address: { city: values.city || undefined, state: values.state || undefined, country: values.country },
    industry: CATEGORY_LABELS[values.category],
    status: "new",
    source,
    score: scoring.score,
    priority: priorityForScore(scoring.score),
    estimatedValue: { amount: SERVICE_ESTIMATES[values.recommendedService], currency: "USD" },
    recommendedService: SERVICE_LABELS[values.recommendedService],
    serviceInterest: [SERVICE_LABELS[values.recommendedService]],
    contactEligibility: values.email || values.phone ? "eligible" : "needs_review",
    notes: values.notes || undefined,
    tags: ["lead-finder", "manual", CATEGORY_LABELS[values.category]],
    discovery: {
      provider: "manual",
      category: values.category,
      websiteStatus: "unverified",
      websiteQuality: "unknown",
      recommendedService: values.recommendedService,
      discoveredAt: now,
    },
  };
}

export function buildResultsCsv(rows: readonly AnnotatedBusiness[]): string {
  return toCsv([
    [
      "Business name",
      "Category",
      "Street",
      "City",
      "State",
      "Country",
      "Website",
      "Website status",
      "Website quality",
      "Public email",
      "Phone",
      "Lead score",
      "Recommended service",
      "Data source",
      "Source record",
      "Discovered",
      "Duplicate of",
    ],
    ...rows.map((row) => [
      row.name,
      CATEGORY_LABELS[row.category],
      row.location.street ?? "",
      row.location.city,
      row.location.state,
      row.location.country,
      row.website ?? "",
      row.website ? WEBSITE_STATUS_LABELS[row.websiteStatus] : "Not listed (unverified)",
      WEBSITE_QUALITY_LABELS[row.websiteQuality],
      row.email ?? "",
      row.phone ?? "",
      row.score,
      SERVICE_LABELS[row.recommendedService],
      PROVIDER_LABELS[row.provider],
      row.externalId,
      formatDate(row.discoveredAt, "yyyy-MM-dd HH:mm"),
      row.duplicate ? `${row.duplicate.name} (${row.duplicate.reason})` : "",
    ]),
  ]);
}

/** One-line description of a filter set, for history and saved searches. */
export function describeFilters(filters: LeadFinderFilters): string {
  const place = [filters.city, filters.state, filters.country].filter(Boolean).join(", ");
  const category = filters.category === "all" ? "All categories" : CATEGORY_LABELS[filters.category];
  const service = filters.targetService === "any" ? null : SERVICE_LABELS[filters.targetService];
  return [category, place, service, `score ≥ ${filters.minScore}`].filter(Boolean).join(" · ");
}
