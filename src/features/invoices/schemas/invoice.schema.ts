import { z } from "zod";
import { currencySchema } from "@/features/shared-schemas";

export const invoiceStatusSchema = z.enum(["draft", "sent", "paid", "overdue", "cancelled"]);

export const invoiceLineItemSchema = z.object({
  id: z.string(),
  description: z.string().trim().min(1, "Description is required").max(200),
  quantity: z.number().positive("Quantity must be greater than 0"),
  unitPrice: z.number().min(0, "Price cannot be negative"),
});

export const invoiceFormSchema = z.object({
  number: z.string().trim().min(1, "Invoice number is required"),
  clientId: z.string().min(1, "Select a client"),
  projectId: z.string().optional(),
  status: invoiceStatusSchema,
  currency: currencySchema,
  lineItems: z.array(invoiceLineItemSchema).min(1, "Add at least one line item"),
  taxRate: z.number().min(0).max(100),
  issueDate: z.iso.datetime(),
  dueDate: z.iso.datetime(),
  notes: z.string().trim().max(2000).optional(),
});

export type InvoiceFormValues = z.infer<typeof invoiceFormSchema>;
