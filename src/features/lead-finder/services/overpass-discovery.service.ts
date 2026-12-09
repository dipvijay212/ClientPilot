import { appConfig } from "@/config";
import { generateOverpassElements, simulateWebsiteCheck, type MockOverpassArea, type MockOverpassElement } from "@/mocks";
import { fail, httpClient, ok } from "@/services";
import type { ApiResult, BusinessCategory, WebsiteQuality, WebsiteVerificationStatus } from "@/types";
import { BUSINESS_CATEGORIES, CATEGORY_LABELS, findCountry, type CountryOption } from "../constants";
import type { DiscoveredBusiness, DiscoverySearchResult, LeadFinderFilters, SearchProgress } from "../types";
import { websiteDomain } from "@/features/leads";
import { scoreBusiness } from "./lead-scoring";

export interface DiscoverySearchOptions {
  signal?: AbortSignal;
  onProgress?: (progress: SearchProgress) => void;
}

export interface DiscoveryService {
  /** True when results are simulated (demo mode). */
  readonly simulated: boolean;
  search(filters: LeadFinderFilters, options?: DiscoverySearchOptions): Promise<ApiResult<DiscoverySearchResult>>;
}

const cancelled = () => fail("CANCELLED", "Search cancelled.");

/** Resolves after `ms`, or early with `false` when the signal aborts. */
function wait(ms: number, signal?: AbortSignal): Promise<boolean> {
  if (signal?.aborted) return Promise.resolve(false);
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve(true);
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      resolve(false);
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

/** OSM tag selectors per category, used to build the (displayed, never sent) Overpass QL. */
const CATEGORY_SELECTORS: Record<BusinessCategory, readonly string[]> = {
  textile_saree: ['["shop"="fabric"]', '["shop"="clothes"]["clothes"~"saree"]', '["shop"="textiles"]'],
  restaurant: ['["amenity"~"^(restaurant|fast_food|cafe)$"]'],
  hotel: ['["tourism"~"^(hotel|guest_house)$"]'],
  real_estate: ['["office"="estate_agent"]'],
  clinic: ['["amenity"~"^(clinic|dentist)$"]', '["healthcare"="clinic"]'],
  manufacturer: ['["industrial"="factory"]', '["craft"]["craft"!~"^(electrician|plumber)$"]', '["man_made"="works"]'],
  wholesaler: ['["shop"~"^(wholesale|trade)$"]'],
  retail: ['["shop"~"^(convenience|variety_store|hardware|shoes)$"]'],
  jewellery: ['["shop"="jewelry"]'],
  education: ['["amenity"~"^(college|school)$"]', '["office"="educational_institution"]'],
  local_service: ['["shop"~"^(hairdresser|laundry)$"]', '["craft"~"^(electrician|plumber)$"]'],
};

/** Overpass QL a live integration would send. Shown to the admin for transparency. */
export function buildOverpassQuery(filters: LeadFinderFilters): string {
  const areaName = filters.city || filters.state || filters.country;
  const adminLevel = filters.city ? "8" : filters.state ? "4" : "2";
  const categories = filters.category === "all" ? BUSINESS_CATEGORIES : [filters.category];
  const selectors = categories.flatMap((category) => CATEGORY_SELECTORS[category]);
  const escape = (value: string) => value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  return [
    "[out:json][timeout:60];",
    `area["name"="${escape(areaName)}"]["admin_level"="${adminLevel}"]->.searchArea;`,
    "(",
    ...selectors.map((selector) => `  nwr${selector}["name"](area.searchArea);`),
    ");",
    `out center tags ${Math.min(filters.maxResults * 4, 800)};`,
  ].join("\n");
}

function areasFor(country: CountryOption, filters: LeadFinderFilters): MockOverpassArea[] {
  const states = filters.state ? country.states.filter((state) => state.name === filters.state) : country.states;
  return states.flatMap((state) =>
    (filters.city ? state.cities.filter((city) => city === filters.city) : state.cities).map((city) => ({
      countryCode: country.code,
      country: country.name,
      state: state.name,
      city,
    })),
  );
}

function verify(website: string | undefined): { status: WebsiteVerificationStatus; quality: WebsiteQuality } {
  // No website in the source data is NOT proof the business has none: keep it unverified.
  if (!website) return { status: "unverified", quality: "unknown" };
  const domain = websiteDomain(website);
  if (!domain) return { status: "unverified", quality: "unknown" };
  const check = simulateWebsiteCheck(domain);
  if (check.outcome === "reachable") return { status: "verified", quality: check.quality };
  if (check.outcome === "unreachable") return { status: "unreachable", quality: "unknown" };
  return { status: "unverified", quality: "unknown" };
}

function normalize(element: MockOverpassElement, area: MockOverpassArea, category: BusinessCategory, filters: LeadFinderFilters, now: string): DiscoveredBusiness {
  const { tags } = element;
  const website = tags.website ?? tags["contact:website"];
  const email = tags.email ?? tags["contact:email"];
  const phone = tags.phone ?? tags["contact:phone"];
  const check = verify(website);
  const scoring = scoreBusiness(
    {
      category,
      hasWebsite: Boolean(website),
      websiteStatus: check.status,
      websiteQuality: check.quality,
      hasEmail: Boolean(email),
      hasPhone: Boolean(phone),
    },
    filters.targetService,
  );
  const externalId = `${element.type}/${element.id}`;

  return {
    id: `overpass:${externalId}`,
    provider: "overpass",
    externalId,
    name: tags.name ?? `Unnamed ${CATEGORY_LABELS[category].toLowerCase()}`,
    category,
    location: {
      country: area.country,
      state: area.state,
      city: area.city,
      street: tags["addr:street"],
      postcode: tags["addr:postcode"],
    },
    website,
    email,
    phone,
    websiteStatus: check.status,
    websiteQuality: check.quality,
    websiteCheckedAt: website ? now : undefined,
    score: scoring.score,
    scoreFactors: scoring.factors,
    recommendedService: scoring.recommendedService,
    serviceFit: scoring.serviceFit,
    recommendationReason: scoring.reason,
    sourceTags: tags,
    discoveredAt: now,
  };
}

function matchesFilters(business: DiscoveredBusiness, filters: LeadFinderFilters): boolean {
  if (filters.targetService !== "any" && !business.serviceFit.includes(filters.targetService)) return false;
  if (filters.websiteAvailability === "listed" && !business.website) return false;
  if (filters.websiteAvailability === "not_listed" && business.website) return false;
  if (filters.websiteQuality !== "any" && business.websiteQuality !== filters.websiteQuality) return false;
  const hasEmail = Boolean(business.email);
  const hasPhone = Boolean(business.phone);
  if (filters.contactAvailability === "email" && !hasEmail) return false;
  if (filters.contactAvailability === "phone" && !hasPhone) return false;
  if (filters.contactAvailability === "any_contact" && !hasEmail && !hasPhone) return false;
  if (filters.contactAvailability === "email_and_phone" && !(hasEmail && hasPhone)) return false;
  return business.score >= filters.minScore;
}

/**
 * Simulated Overpass discovery. Generates fictional businesses locally and
 * walks through the same stages a real search would, with progress and
 * cancellation. It makes no network requests and scrapes nothing.
 */
export const mockOverpassDiscoveryService: DiscoveryService = {
  simulated: true,

  async search(filters, { signal, onProgress } = {}) {
    const startedAt = performance.now();
    const country = findCountry(filters.country);
    if (!country) return fail("VALIDATION_ERROR", "Choose a supported country.");
    const report = (progress: SearchProgress) => {
      if (!signal?.aborted) onProgress?.(progress);
    };

    const query = buildOverpassQuery(filters);
    report({ stage: "query", percent: 5, message: "Building the Overpass query", found: 0 });
    if (!(await wait(350, signal))) return cancelled();

    const areas = areasFor(country, filters);
    const categories = filters.category === "all" ? BUSINESS_CATEGORIES : [filters.category];
    const raw: { element: MockOverpassElement; area: MockOverpassArea; category: BusinessCategory }[] = [];
    let step = 0;
    const steps = areas.length;
    for (const area of areas) {
      for (const category of categories) {
        for (const element of generateOverpassElements(area, category)) raw.push({ element, area, category });
      }
      step += 1;
      report({ stage: "fetch", percent: 5 + Math.round((step / steps) * 40), message: `Searching ${area.city}`, found: raw.length });
      if (!(await wait(Math.max(60, 900 / steps), signal))) return cancelled();
    }

    report({ stage: "normalize", percent: 55, message: "Normalizing business records", found: raw.length });
    if (!(await wait(300, signal))) return cancelled();
    const now = new Date().toISOString();
    const businesses = raw.map(({ element, area, category }) => normalize(element, area, category, filters, now));

    const withWebsite = businesses.filter((business) => business.website).length;
    report({ stage: "verify", percent: 70, message: `Checking ${withWebsite} listed websites (simulated)`, found: businesses.length });
    if (!(await wait(700, signal))) return cancelled();

    report({ stage: "score", percent: 90, message: "Scoring and ranking leads", found: businesses.length });
    if (!(await wait(300, signal))) return cancelled();

    const matched = businesses.filter((business) => matchesFilters(business, filters)).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
    report({ stage: "score", percent: 100, message: "Done", found: businesses.length });

    return ok({
      results: matched.slice(0, filters.maxResults),
      totalScanned: businesses.length,
      totalMatched: matched.length,
      query,
      durationMs: Math.round(performance.now() - startedAt),
    });
  },
};

/** Future backend: the server runs the Overpass query and website checks. */
const httpDiscoveryService: DiscoveryService = {
  simulated: false,
  search: (filters, { signal } = {}) => httpClient.post<DiscoverySearchResult>("/lead-finder/search", filters, { signal }),
};

export const discoveryService: DiscoveryService = appConfig.api.useMock ? mockOverpassDiscoveryService : httpDiscoveryService;
