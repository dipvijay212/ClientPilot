import { z } from "zod";
import { contactSchema, tagsSchema } from "@/features/shared-schemas";

export const clientStatusSchema = z.enum(["active", "inactive", "churned"]);

export const clientFormSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  company: z.string().trim().min(1, "Company is required").max(120),
  contact: contactSchema,
  address: z.object({
    city: z.string().trim().max(80).optional(),
    country: z.string().trim().min(2, "Country is required").max(80),
    timezone: z.string().trim().max(60).optional(),
  }),
  status: clientStatusSchema,
  industry: z.string().trim().min(1, "Industry is required").max(80),
  notes: z.string().trim().max(2000).optional(),
  tags: tagsSchema,
});

export type ClientFormValues = z.infer<typeof clientFormSchema>;
