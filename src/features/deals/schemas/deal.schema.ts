import { z } from "zod";
import { moneySchema } from "@/features/shared-schemas";

export const dealStageSchema = z.enum(["discovery", "proposal", "negotiation", "closed_won", "closed_lost"]);

export const dealFormSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(120),
  clientId: z.string().optional(),
  leadId: z.string().optional(),
  stage: dealStageSchema,
  value: moneySchema,
  probability: z.number().int().min(0).max(100),
  expectedCloseDate: z.iso.datetime({ error: "Pick a close date" }),
  notes: z.string().trim().max(2000).optional(),
});

export type DealFormValues = z.infer<typeof dealFormSchema>;
