import { z } from "zod";

export const currencySchema = z.enum(["USD", "EUR", "GBP", "INR", "AUD", "CAD"]);
export const prioritySchema = z.enum(["low", "medium", "high", "urgent"]);

export const moneySchema = z.object({
  amount: z.number({ error: "Enter an amount" }).min(0, "Amount cannot be negative"),
  currency: currencySchema,
});

export const optionalUrl = z.union([z.url("Enter a valid URL"), z.literal("")]).optional();

export const contactSchema = z.object({
  email: z.email("Enter a valid email address"),
  phone: z.string().trim().max(30).optional(),
  website: optionalUrl,
  linkedinUrl: optionalUrl,
});

export const tagsSchema = z.array(z.string().trim().min(1).max(30)).max(10);
