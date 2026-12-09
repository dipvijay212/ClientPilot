import { z } from "zod";
import { contactSchema, moneySchema, tagsSchema } from "@/features/shared-schemas";

export const leadStatusSchema = z.enum(["new", "contacted", "interested", "qualified", "proposal_sent", "won", "lost"]);
export const leadSourceSchema = z.enum(["referral", "linkedin", "upwork", "website", "cold_outreach", "other"]);

export const leadFormSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  company: z.string().trim().min(1, "Company is required").max(120),
  contact: contactSchema,
  status: leadStatusSchema,
  source: leadSourceSchema,
  score: z.number().int().min(0).max(100),
  estimatedValue: moneySchema,
  serviceInterest: z.array(z.string().trim().min(1)).max(10),
  notes: z.string().trim().max(2000).optional(),
  nextFollowUpAt: z.iso.datetime().optional(),
  tags: tagsSchema,
});

export type LeadFormValues = z.infer<typeof leadFormSchema>;
