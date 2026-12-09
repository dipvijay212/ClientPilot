import { z } from "zod";
import { optionalUrl } from "@/features/shared-schemas";
import { BUSINESS_CATEGORIES, findCountry, findState, TARGET_SERVICES } from "../constants";

export const businessCategorySchema = z.enum(BUSINESS_CATEGORIES);
export const targetServiceSchema = z.enum(TARGET_SERVICES);

export const websiteAvailabilitySchema = z.enum(["any", "listed", "not_listed"]);
export const websiteQualityFilterSchema = z.enum(["any", "good", "needs_improvement", "poor", "unknown"]);
export const contactAvailabilitySchema = z.enum(["any", "any_contact", "email", "phone", "email_and_phone"]);

/** Country/state/city must describe a known area. Shared by both forms. */
function refineLocation(value: { country: string; state: string; city: string }, ctx: z.RefinementCtx) {
  const country = findCountry(value.country);
  if (!country) {
    ctx.addIssue({ code: "custom", path: ["country"], message: "Choose a country" });
    return;
  }
  if (value.state && !findState(value.country, value.state)) {
    ctx.addIssue({ code: "custom", path: ["state"], message: "Choose a state in the selected country" });
  }
  if (value.city && !findState(value.country, value.state)?.cities.includes(value.city)) {
    ctx.addIssue({ code: "custom", path: ["city"], message: "Choose a city in the selected state" });
  }
}

export const leadFinderFiltersSchema = z
  .object({
    country: z.string().min(1, { error: "Choose a country" }),
    state: z.string(),
    city: z.string(),
    category: z.union([z.literal("all"), businessCategorySchema]),
    targetService: z.union([z.literal("any"), targetServiceSchema]),
    websiteAvailability: websiteAvailabilitySchema,
    websiteQuality: websiteQualityFilterSchema,
    contactAvailability: contactAvailabilitySchema,
    minScore: z
      .number({ error: "Enter a score from 0 to 100" })
      .int({ error: "Use a whole number" })
      .min(0, { error: "Minimum is 0" })
      .max(100, { error: "Maximum is 100" }),
    maxResults: z.number().int().min(1).max(200),
    provider: z.literal("overpass"),
  })
  .superRefine(refineLocation);

export type LeadFinderFilters = z.infer<typeof leadFinderFiltersSchema>;

export const DEFAULT_FILTERS: LeadFinderFilters = {
  country: "India",
  state: "Gujarat",
  city: "Surat",
  category: "all",
  targetService: "any",
  websiteAvailability: "any",
  websiteQuality: "any",
  contactAvailability: "any",
  minScore: 50,
  maxResults: 50,
  provider: "overpass",
};

export const saveSearchSchema = z.object({
  name: z.string().trim().min(2, { error: "Name must be at least 2 characters" }).max(60, { error: "Keep it under 60 characters" }),
});

export type SaveSearchValues = z.infer<typeof saveSearchSchema>;

export const manualLeadSchema = z
  .object({
    businessName: z.string().trim().min(2, { error: "Business name is required" }).max(120),
    contactName: z.string().trim().max(80),
    category: businessCategorySchema,
    country: z.string().min(1, { error: "Choose a country" }),
    state: z.string(),
    city: z.string(),
    website: optionalUrl,
    email: z.union([z.email({ error: "Enter a valid email address" }), z.literal("")]),
    phone: z.string().trim().max(30),
    recommendedService: targetServiceSchema,
    notes: z.string().trim().max(2000),
  })
  .superRefine(refineLocation);

export type ManualLeadValues = z.infer<typeof manualLeadSchema>;
