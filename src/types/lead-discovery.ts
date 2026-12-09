import type { ISODateString } from "./common";

/** Business categories Lead Finder can search for. */
export type BusinessCategory =
  | "textile_saree"
  | "restaurant"
  | "hotel"
  | "real_estate"
  | "clinic"
  | "manufacturer"
  | "wholesaler"
  | "retail"
  | "jewellery"
  | "education"
  | "local_service";

/** Services the admin sells. */
export type TargetService = "website_development" | "website_redesign" | "seo" | "custom_software";

/**
 * Whether a website is known to exist and respond.
 * - verified: a website is listed and the (simulated) check reached it
 * - unverified: not checked, or no website is listed in the source data
 *   (a missing field never proves the business has no website)
 * - unreachable: a website is listed but the (simulated) check got no response
 */
export type WebsiteVerificationStatus = "verified" | "unverified" | "unreachable";

/** Only known for verified websites; everything else is "unknown". */
export type WebsiteQuality = "good" | "needs_improvement" | "poor" | "unknown";

/** Where a discovered lead came from. */
export type DiscoveryProvider = "overpass" | "manual";

/** Discovery metadata stored on a Lead saved from Lead Finder. */
export interface LeadDiscovery {
  provider: DiscoveryProvider;
  /** Source record id, e.g. "node/4100023" for OpenStreetMap. */
  externalId?: string;
  category: BusinessCategory;
  websiteStatus: WebsiteVerificationStatus;
  websiteQuality: WebsiteQuality;
  recommendedService: TargetService;
  discoveredAt: ISODateString;
}
