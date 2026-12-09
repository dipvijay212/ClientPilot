import { z } from "zod";
import { currencySchema, prioritySchema } from "@/features/shared-schemas";

export const leadStatusSchema = z.enum([
  "new",
  "researching",
  "qualified",
  "proposal_ready",
  "contacted",
  "replied",
  "interested",
  "meeting_scheduled",
  "negotiation",
  "converted",
  "rejected",
  "inactive",
  "do_not_contact",
]);
export const leadSourceSchema = z.enum(["referral", "linkedin", "upwork", "website", "cold_outreach", "lead_finder", "csv_import", "other"]);
export const contactEligibilitySchema = z.enum(["eligible", "needs_review", "not_eligible"]);

const optionalDateTime = z.string().refine((value) => value === "" || !Number.isNaN(Date.parse(value)), { error: "Enter a valid date and time" });

/** Comma-, semicolon- or pipe-separated tags → unique, trimmed list. */
export function parseTags(text: string): string[] {
  const seen = new Set<string>();
  return text
    .split(/[,;|]/)
    .map((tag) => tag.trim())
    .filter((tag) => {
      const key = tag.toLowerCase();
      if (!tag || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

export const leadFormSchema = z
  .object({
    company: z.string().trim().min(2, { error: "Business name is required" }).max(120),
    name: z.string().trim().max(80),
    email: z.union([z.email({ error: "Enter a valid email address" }), z.literal("")]),
    phone: z.string().trim().max(30, { error: "Keep the phone number under 30 characters" }),
    website: z.union([z.url({ error: "Enter a full URL, including https://" }), z.literal("")]),
    industry: z.string().trim().max(80),
    street: z.string().trim().max(160),
    city: z.string().trim().max(80),
    state: z.string().trim().max(80),
    country: z.string().trim().min(2, { error: "Country is required" }).max(80),
    source: leadSourceSchema,
    score: z.number({ error: "Enter a score from 0 to 100" }).int({ error: "Use a whole number" }).min(0, { error: "Minimum is 0" }).max(100, { error: "Maximum is 100" }),
    priority: prioritySchema,
    estimatedValue: z.number({ error: "Enter an amount" }).min(0, { error: "Amount cannot be negative" }),
    currency: currencySchema,
    recommendedService: z.string().trim().max(80),
    status: leadStatusSchema,
    contactEligibility: contactEligibilitySchema,
    notes: z.string().trim().max(2000, { error: "Keep notes under 2,000 characters" }),
    tags: z.string().max(400),
    lastContactedAt: optionalDateTime,
    nextFollowUpAt: optionalDateTime,
  })
  .superRefine((values, ctx) => {
    const tags = parseTags(values.tags);
    if (tags.length > 10) ctx.addIssue({ code: "custom", path: ["tags"], message: "Use at most 10 tags" });
    if (tags.some((tag) => tag.length > 30)) ctx.addIssue({ code: "custom", path: ["tags"], message: "Each tag must be 30 characters or fewer" });
    if (values.status === "do_not_contact" && values.contactEligibility !== "not_eligible") {
      ctx.addIssue({ code: "custom", path: ["contactEligibility"], message: "Do not contact leads must be Not eligible" });
    }
    const blocked = values.status === "do_not_contact" || values.contactEligibility === "not_eligible";
    if (blocked && values.nextFollowUpAt) {
      ctx.addIssue({ code: "custom", path: ["nextFollowUpAt"], message: "Remove the follow-up: this lead must not be contacted" });
    }
  });

export type LeadFormValues = z.infer<typeof leadFormSchema>;

export const noteSchema = z.object({
  text: z.string().trim().min(1, { error: "Write a note first" }).max(2000, { error: "Keep notes under 2,000 characters" }),
});
export type NoteValues = z.infer<typeof noteSchema>;

const futureDateTime = z
  .string()
  .min(1, { error: "Choose a date and time" })
  .refine((value) => !Number.isNaN(Date.parse(value)), { error: "Enter a valid date and time" });

export const followUpSchema = z.object({
  dueAt: futureDateTime,
  note: z.string().trim().max(500),
});
export type FollowUpValues = z.infer<typeof followUpSchema>;

export const meetingSchema = z.object({
  title: z.string().trim().min(3, { error: "Add a title" }).max(120),
  type: z.enum(["discovery", "proposal_review", "project_review", "check_in"]),
  startAt: futureDateTime,
  durationMinutes: z.number().int().min(15).max(240),
  location: z.enum(["google_meet", "zoom", "phone", "in_person"]),
});
export type MeetingValues = z.infer<typeof meetingSchema>;

export const emailSchema = z.object({
  subject: z.string().trim().min(3, { error: "Add a subject" }).max(160),
  body: z.string().trim().min(10, { error: "Write at least a short message" }).max(5000),
});
export type EmailValues = z.infer<typeof emailSchema>;
