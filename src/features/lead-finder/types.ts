import type {
  BusinessCategory,
  DiscoveryProvider,
  EntityId,
  BaseEntity,
  ISODateString,
  TargetService,
  WebsiteQuality,
  WebsiteVerificationStatus,
} from "@/types";
import type { contactAvailabilitySchema, LeadFinderFilters, websiteAvailabilitySchema } from "./schemas/lead-finder.schema";
import type { z } from "zod";

export type { LeadFinderFilters };
export type WebsiteAvailability = z.infer<typeof websiteAvailabilitySchema>;
export type ContactAvailability = z.infer<typeof contactAvailabilitySchema>;

export interface BusinessLocation {
  country: string;
  state: string;
  city: string;
  street?: string;
  postcode?: string;
}

export interface ScoreFactor {
  label: string;
  points: number;
}

/** A business record returned by a discovery provider, normalized and scored. */
export interface DiscoveredBusiness {
  /** Stable id for this record within Lead Finder, e.g. "overpass:node/4100023". */
  id: string;
  provider: DiscoveryProvider;
  /** Provider record id, e.g. "node/4100023". */
  externalId: string;
  name: string;
  category: BusinessCategory;
  location: BusinessLocation;
  website?: string;
  email?: string;
  phone?: string;
  websiteStatus: WebsiteVerificationStatus;
  websiteQuality: WebsiteQuality;
  /** When the (simulated) website check ran; absent when nothing was checked. */
  websiteCheckedAt?: ISODateString;
  score: number;
  scoreFactors: ScoreFactor[];
  recommendedService: TargetService;
  serviceFit: TargetService[];
  recommendationReason: string;
  /** Raw source tags, kept for transparency. */
  sourceTags: Record<string, string>;
  discoveredAt: ISODateString;
}

export type DuplicateMatch =
  | { kind: "lead"; leadId: EntityId; name: string; reason: string; sameRecord: boolean }
  | { kind: "result"; resultId: string; name: string; reason: string };

/** A result plus its duplicate status against saved leads and earlier results. */
export interface AnnotatedBusiness extends DiscoveredBusiness {
  duplicate?: DuplicateMatch;
}

export type SearchStage = "query" | "fetch" | "normalize" | "verify" | "score";

export interface SearchProgress {
  stage: SearchStage;
  /** 0–100 */
  percent: number;
  message: string;
  /** Records found so far (after the fetch stage). */
  found: number;
}

export interface DiscoverySearchResult {
  results: DiscoveredBusiness[];
  /** Records the source returned before filters. */
  totalScanned: number;
  /** Records that matched filters before the max-results cap. */
  totalMatched: number;
  /** The Overpass QL that a live integration would send. */
  query: string;
  durationMs: number;
}

export type SearchRunStatus = "completed" | "cancelled" | "failed";

export interface SearchHistoryEntry extends BaseEntity {
  filters: LeadFinderFilters;
  status: SearchRunStatus;
  resultCount: number;
  durationMs: number;
  errorMessage?: string;
}

export interface SavedLeadSearch extends BaseEntity {
  name: string;
  filters: LeadFinderFilters;
}
