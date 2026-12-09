import type { Activity } from "@/types";

export const mockActivities: Activity[] = [
  { id: "act_001", type: "payment_received", title: "Payment received from Brightleaf Organics", description: "INV-2026-031 · $3,200", related: { type: "invoice", id: "inv_001" }, createdAt: "2026-10-27T10:00:00.000Z", updatedAt: "2026-10-27T10:00:00.000Z" },
  { id: "act_002", type: "invoice_sent", title: "Invoice sent to Northwind Dental Group", related: { type: "invoice", id: "inv_002" }, createdAt: "2026-11-30T10:00:00.000Z", updatedAt: "2026-11-30T10:00:00.000Z" },
  { id: "act_003", type: "email", title: "Proposal emailed to Weber & Partners Law", related: { type: "lead", id: "led_002" }, createdAt: "2026-12-01T10:00:00.000Z", updatedAt: "2026-12-01T10:00:00.000Z" },
  { id: "act_004", type: "call", title: "Intro call with Marcus Chen", description: "Interested in a booking platform; budget confirmed.", related: { type: "lead", id: "led_001" }, createdAt: "2026-12-03T16:00:00.000Z", updatedAt: "2026-12-03T16:00:00.000Z" },
  { id: "act_005", type: "ai_suggestion", title: "Suggested follow-up for Emily Carter", description: "No reply in 3 days. Send a short portfolio examples email.", related: { type: "lead", id: "led_004" }, createdAt: "2026-12-08T09:00:00.000Z", updatedAt: "2026-12-08T09:00:00.000Z" },
];
