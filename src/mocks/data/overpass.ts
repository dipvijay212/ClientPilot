import type { BusinessCategory, WebsiteQuality } from "@/types";
import { createRng } from "../factory";

/**
 * FICTIONAL OpenStreetMap-style records for the simulated Overpass service.
 * Every business, website (.example, RFC 2606), email and phone number here is
 * invented. Records are generated from a seed per area + category, so the same
 * search always returns the same businesses.
 */

export interface MockOverpassElement {
  type: "node" | "way";
  id: number;
  tags: Record<string, string>;
}

export interface MockOverpassArea {
  countryCode: "IN" | "US" | "GB" | "AU" | "CA";
  country: string;
  state: string;
  city: string;
}

/** FNV-1a: stable string → 32-bit seed. */
export function hashString(value: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

const CATEGORY_TAGS: Record<BusinessCategory, readonly Record<string, string>[]> = {
  textile_saree: [{ shop: "fabric" }, { shop: "clothes", clothes: "saree" }, { shop: "textiles" }],
  restaurant: [{ amenity: "restaurant" }, { amenity: "fast_food" }, { amenity: "cafe" }],
  hotel: [{ tourism: "hotel" }, { tourism: "guest_house" }],
  real_estate: [{ office: "estate_agent" }],
  clinic: [{ amenity: "clinic" }, { amenity: "dentist" }, { healthcare: "clinic" }],
  manufacturer: [{ industrial: "factory" }, { craft: "metal_construction" }, { man_made: "works" }],
  wholesaler: [{ shop: "wholesale" }, { shop: "trade" }],
  retail: [{ shop: "convenience" }, { shop: "variety_store" }, { shop: "hardware" }, { shop: "shoes" }],
  jewellery: [{ shop: "jewelry" }],
  education: [{ amenity: "college" }, { amenity: "school" }, { office: "educational_institution" }],
  local_service: [{ shop: "hairdresser" }, { shop: "laundry" }, { craft: "electrician" }, { craft: "plumber" }],
};

const NAME_PARTS: Record<BusinessCategory, { first: readonly string[]; second: readonly string[] }> = {
  textile_saree: {
    first: ["Rangoli", "Kesar", "Sutra", "Paridhan", "Resham", "Kalanjali", "Tanvika", "Ambika", "Silkwave", "Meera"],
    second: ["Sarees", "Textiles", "Silk House", "Fabrics", "Saree Emporium", "Handlooms"],
  },
  restaurant: {
    first: ["Copper Pot", "Saffron Leaf", "Blue Ember", "Tandoor Lane", "Harbour Table", "Olive & Thyme", "Masala Junction", "Green Fork", "Brickstone", "Little Lantern"],
    second: ["Kitchen", "Bistro", "Eatery", "Dhaba", "Grill", "Diner"],
  },
  hotel: {
    first: ["Riverside", "Royal Orchid", "Maple Court", "Sunrise", "Heritage", "Lakeview", "Palm Grove", "Silver Oak"],
    second: ["Hotel", "Inn", "Residency", "Suites", "Guest House"],
  },
  real_estate: {
    first: ["Keystone", "Brightdoor", "Landmark", "Urbanaxis", "Homestead", "Northgate", "Square Foot", "Cornerstone"],
    second: ["Realty", "Properties", "Estates", "Homes", "Realtors"],
  },
  clinic: {
    first: ["CarePoint", "Wellspring", "Smile Studio", "Lifeline", "Arogya", "Clearview", "Healing Hands", "Sunbeam"],
    second: ["Clinic", "Dental Care", "Health Centre", "Physiotherapy", "Polyclinic"],
  },
  manufacturer: {
    first: ["Precision", "Ironcraft", "Shakti", "Apex", "Unity", "Bluecore", "Vardhman", "Stellar"],
    second: ["Industries", "Engineering Works", "Polymers", "Fabricators", "Manufacturing Co"],
  },
  wholesaler: {
    first: ["Metro", "Bulkmart", "Ganesh", "Everyday", "Prime", "Harbor", "Sagar", "Crossroads"],
    second: ["Traders", "Wholesale", "Distributors", "Supply Co", "Agencies"],
  },
  retail: {
    first: ["Corner", "Daily Needs", "Footstep", "Tool Shed", "Bright Mart", "Urban Basket", "Family", "Quickstop"],
    second: ["Store", "Mart", "Shop", "General Store", "Supplies"],
  },
  jewellery: {
    first: ["Swarna", "Goldleaf", "Ratna", "Moonstone", "Heritage", "Kundan", "Silverline", "Aurum"],
    second: ["Jewellers", "Jewels", "Gold & Diamonds", "Ornaments"],
  },
  education: {
    first: ["Bright Minds", "Vidya", "Pinnacle", "Learning Tree", "Scholars", "Ascend", "Gyan", "Northstar"],
    second: ["Academy", "Institute", "Coaching Centre", "Learning Centre", "College"],
  },
  local_service: {
    first: ["QuickFix", "Spark", "Fresh Fold", "Style Studio", "Pipeline", "HandyPro", "Neat & Clean", "Volt"],
    second: ["Services", "Electricals", "Laundry", "Salon", "Plumbing", "Repairs"],
  },
};

const STREETS = ["Station Road", "Market Street", "Ring Road", "High Street", "Main Road", "Park Avenue", "Mill Lane", "Temple Road", "King Street", "Lake Road"];

function slugify(value: string): string {
  return value.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "").slice(0, 24);
}

/** Phone numbers from ranges reserved for fiction where they exist (US/CA 555-01xx, UK 07700 900xxx, AU 0491 570xxx). */
function fictionalPhone(countryCode: MockOverpassArea["countryCode"], n: number): string {
  const pad = (value: number, length: number) => String(value).padStart(length, "0");
  switch (countryCode) {
    case "US":
    case "CA":
      return `+1 555-01${pad(n % 100, 2)}`;
    case "GB":
      return `+44 7700 900${pad(n % 1000, 3)}`;
    case "AU":
      return `+61 491 570 ${pad(n % 1000, 3)}`;
    case "IN":
      // No reserved fictional range exists; a leading 00000 block is not a valid Indian mobile number.
      return `+91 00000 ${pad(n % 100_000, 5)}`;
  }
}

/** Fictional raw elements for one area and category. */
export function generateOverpassElements(area: MockOverpassArea, category: BusinessCategory): MockOverpassElement[] {
  const seed = hashString(`${area.country}|${area.state}|${area.city}|${category}`);
  const rng = createRng(seed);
  const parts = NAME_PARTS[category];
  const count = rng.int(5, 14);
  const usedNames = new Set<string>();
  const elements: MockOverpassElement[] = [];

  for (let index = 0; index < count; index += 1) {
    const previous = elements[elements.length - 1];
    const id = 9_000_000_000 + (seed % 900_000) * 100 + index;
    const street = rng.pick(STREETS);
    const baseTags: Record<string, string> = {
      ...rng.pick(CATEGORY_TAGS[category]),
      "addr:street": `${rng.int(1, 240)} ${street}`,
      "addr:city": area.city,
      "addr:state": area.state,
      "addr:country": area.countryCode,
    };
    if (rng.chance(0.6)) baseTags["addr:postcode"] = String(rng.int(10000, 99999));

    // Occasionally a second branch of the previous business: same website/phone, different street.
    if (previous && rng.chance(0.08)) {
      const branchTags: Record<string, string> = { ...baseTags, name: `${previous.tags.name ?? "Branch"} (${street})` };
      for (const key of ["website", "contact:website", "phone", "email"]) {
        const value = previous.tags[key];
        if (value) branchTags[key] = value;
      }
      elements.push({ type: "node", id, tags: branchTags });
      continue;
    }

    let name = `${rng.pick(parts.first)} ${rng.pick(parts.second)}`;
    if (usedNames.has(name)) name = `${name} ${street.split(" ")[0]}`;
    usedNames.add(name);

    const tags: Record<string, string> = { ...baseTags, name };
    const domain = `${slugify(name)}-${slugify(area.city).slice(0, 8)}.example`;
    const websiteRoll = rng.next();
    if (websiteRoll < 0.4) tags.website = `https://www.${domain}`;
    else if (websiteRoll < 0.55) tags["contact:website"] = `https://${domain}`;
    if (rng.chance(tags.website || tags["contact:website"] ? 0.5 : 0.2)) tags.email = `info@${domain}`;
    if (rng.chance(0.7)) tags.phone = fictionalPhone(area.countryCode, seed + index * 37);
    if (rng.chance(0.3)) tags.opening_hours = rng.pick(["Mo-Sa 10:00-20:00", "Mo-Su 09:00-21:00", "Mo-Fr 09:30-18:30"]);

    elements.push({ type: rng.chance(0.8) ? "node" : "way", id, tags });
  }
  return elements;
}

export interface MockWebsiteCheck {
  outcome: "reachable" | "unreachable" | "inconclusive";
  quality: WebsiteQuality;
}

/** Simulated website check: deterministic per domain. No network request is made. */
export function simulateWebsiteCheck(domain: string): MockWebsiteCheck {
  const roll = hashString(domain) % 100;
  if (roll < 15) return { outcome: "unreachable", quality: "unknown" };
  if (roll < 30) return { outcome: "inconclusive", quality: "unknown" };
  if (roll < 51) return { outcome: "reachable", quality: "poor" };
  if (roll < 79) return { outcome: "reachable", quality: "needs_improvement" };
  return { outcome: "reachable", quality: "good" };
}
