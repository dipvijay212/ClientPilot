import { z } from "zod";
import { moneySchema } from "@/features/shared-schemas";

export const projectStatusSchema = z.enum(["planning", "in_progress", "review", "completed", "on_hold"]);

export const projectFormSchema = z
  .object({
    name: z.string().trim().min(2, "Name is required").max(120),
    clientId: z.string().min(1, "Select a client"),
    status: projectStatusSchema,
    budget: moneySchema,
    progress: z.number().int().min(0).max(100),
    startDate: z.iso.datetime(),
    dueDate: z.iso.datetime(),
    techStack: z.array(z.string().trim().min(1)).max(15),
    description: z.string().trim().max(2000).optional(),
  })
  .refine((value) => value.dueDate >= value.startDate, {
    message: "Due date must be after the start date",
    path: ["dueDate"],
  });

export type ProjectFormValues = z.infer<typeof projectFormSchema>;
