import { z } from "zod";
import { prioritySchema } from "@/features/shared-schemas";

export const taskStatusSchema = z.enum(["todo", "in_progress", "done"]);

export const taskFormSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(160),
  description: z.string().trim().max(2000).optional(),
  status: taskStatusSchema,
  priority: prioritySchema,
  dueDate: z.iso.datetime().optional(),
  related: z
    .object({
      type: z.enum(["lead", "client", "deal", "project", "invoice"]),
      id: z.string().min(1),
    })
    .optional(),
});

export type TaskFormValues = z.infer<typeof taskFormSchema>;
