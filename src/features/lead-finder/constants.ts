import type { BadgeTone } from "@/components/ui/badge";
import type { BusinessCategory, DiscoveryProvider, TargetService, WebsiteQuality, WebsiteVerificationStatus } from "@/types";
import type { ContactAvailability, WebsiteAvailability } from "./types";

export const BUSINESS_CATEGORIES = [
  "textile_saree",
  "restaurant",
  "hotel",
  "real_estate",
  "clinic",
  "manufacturer",
  "wholesaler",
  "retail",
  "jewellery",
  "education",
  "local_service",
] as const satisfies readonly BusinessCategory[];

export const CATEGORY_LABELS: Record<BusinessCategory, string> = {
  textile_saree: "Textile & saree shops",
  restaurant: "Restaurants",
  hotel: "Hotels",
  real_estate: "Real estate",
  clinic: "Clinics",
  manufacturer: "Manufacturers",
  wholesaler: "Wholesalers",
  retail: "Retail shops",
  jewellery: "Jewellery shops",
  education: "Educational institutes",
  local_service: "Local service businesses",
};

export const TARGET_SERVICES = ["website_development", "website_redesign", "seo", "custom_software"] as const satisfies readonly TargetService[];

export const SERVICE_LABELS: Record<TargetService, string> = {
  website_development: "Website development",
  website_redesign: "Website redesign",
  seo: "SEO",
  custom_software: "Custom management software",
};

/** Rough first-project value used as the estimated value of a saved lead (USD). */
export const SERVICE_ESTIMATES: Record<TargetService, number> = {
  website_development: 1500,
  website_redesign: 1200,
  seo: 800,
  custom_software: 4000,
};

export const WEBSITE_STATUS_LABELS: Record<WebsiteVerificationStatus, string> = {
  verified: "Verified",
  unverified: "Unverified",
  unreachable: "Unreachable",
};

export const WEBSITE_STATUS_TONES: Record<WebsiteVerificationStatus, BadgeTone> = {
  verified: "success",
  unverified: "neutral",
  unreachable: "warning",
};

export const WEBSITE_QUALITY_LABELS: Record<WebsiteQuality, string> = {
  good: "Good",
  needs_improvement: "Needs improvement",
  poor: "Poor",
  unknown: "Unknown",
};

export const WEBSITE_AVAILABILITY_LABELS: Record<WebsiteAvailability, string> = {
  any: "Any",
  listed: "Website listed in source",
  not_listed: "No website listed (unverified)",
};

export const CONTACT_AVAILABILITY_LABELS: Record<ContactAvailability, string> = {
  any: "Any",
  any_contact: "Email or phone",
  email: "Has public email",
  phone: "Has business phone",
  email_and_phone: "Email and phone",
};

export const PROVIDER_LABELS: Record<DiscoveryProvider, string> = {
  overpass: "OpenStreetMap (Overpass)",
  manual: "Added manually",
};

/** Discovery providers shown in the filter. Only the simulated Overpass source works in demo mode. */
export const PROVIDER_OPTIONS = [
  { value: "overpass", label: "OpenStreetMap via Overpass (simulated)" },
  { value: "google_places", label: "Google Places (not configured)", disabled: true },
] as const;

export const MAX_RESULT_OPTIONS = [25, 50, 100, 200] as const;

/** Keep this many search history entries. */
export const SEARCH_HISTORY_LIMIT = 25;

export interface StateOption {
  name: string;
  cities: readonly string[];
}

export interface CountryOption {
  code: "IN" | "US" | "GB" | "AU" | "CA";
  name: string;
  states: readonly StateOption[];
}

/** Supported search areas (demo). */
export const LOCATIONS: readonly CountryOption[] = [
  {
    code: "IN",
    name: "India",
    states: [
      { name: "Gujarat", cities: ["Surat", "Ahmedabad", "Vadodara", "Rajkot"] },
      { name: "Maharashtra", cities: ["Mumbai", "Pune", "Nagpur"] },
      { name: "Rajasthan", cities: ["Jaipur", "Udaipur", "Jodhpur"] },
      { name: "Tamil Nadu", cities: ["Chennai", "Coimbatore", "Madurai"] },
    ],
  },
  {
    code: "US",
    name: "United States",
    states: [
      { name: "Texas", cities: ["Austin", "Houston", "Dallas"] },
      { name: "California", cities: ["San Diego", "Sacramento", "Fresno"] },
      { name: "New York", cities: ["Buffalo", "Rochester", "Albany"] },
    ],
  },
  {
    code: "GB",
    name: "United Kingdom",
    states: [
      { name: "England", cities: ["Manchester", "Leeds", "Leicester"] },
      { name: "Scotland", cities: ["Glasgow", "Edinburgh", "Aberdeen"] },
    ],
  },
  {
    code: "AU",
    name: "Australia",
    states: [
      { name: "New South Wales", cities: ["Sydney", "Newcastle", "Wollongong"] },
      { name: "Victoria", cities: ["Melbourne", "Geelong", "Ballarat"] },
    ],
  },
  {
    code: "CA",
    name: "Canada",
    states: [
      { name: "Ontario", cities: ["Toronto", "Ottawa", "Hamilton"] },
      { name: "British Columbia", cities: ["Vancouver", "Victoria", "Kelowna"] },
    ],
  },
];

export function findCountry(name: string): CountryOption | undefined {
  return LOCATIONS.find((country) => country.name === name);
}

export function findState(countryName: string, stateName: string): StateOption | undefined {
  return findCountry(countryName)?.states.find((state) => state.name === stateName);
}
