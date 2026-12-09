import type { Activity } from "@/types";

export const mockActivities: Activity[] = [
  { id: "act_001", type: "payment_received", title: "Payment received from Brightleaf Organics", description: "INV-2026-031 · $3,200", related: { type: "invoice", id: "inv_001" }, createdAt: "2026-10-27T10:00:00.000Z", updatedAt: "2026-10-27T10:00:00.000Z" },
  { id: "act_002", type: "invoice_sent", title: "Invoice sent to Northwind Dental Group", related: { type: "invoice", id: "inv_002" }, createdAt: "2026-11-30T10:00:00.000Z", updatedAt: "2026-11-30T10:00:00.000Z" },
  { id: "act_003", type: "email", title: "Proposal emailed to Weber & Partners Law", related: { type: "lead", id: "led_002" }, createdAt: "2026-12-01T10:00:00.000Z", updatedAt: "2026-12-01T10:00:00.000Z" },
  { id: "act_004", type: "call", title: "Intro call with Marcus Chen", description: "Interested in a booking platform; budget confirmed.", related: { type: "lead", id: "led_001" }, createdAt: "2026-12-03T16:00:00.000Z", updatedAt: "2026-12-03T16:00:00.000Z" },
  { id: "act_005", type: "ai_suggestion", title: "Suggested follow-up for Emily Carter", description: "No reply in 3 days. Send a short portfolio examples email.", related: { type: "lead", id: "led_004" }, createdAt: "2026-12-08T09:00:00.000Z", updatedAt: "2026-12-08T09:00:00.000Z" },
  { id: "act_006", type: "lead_created", title: "Lead created", description: "Source: LinkedIn", related: { type: "lead", id: "led_001" }, createdAt: "2026-11-25T12:00:00.000Z", updatedAt: "2026-11-25T12:00:00.000Z" },
  { id: "act_007", type: "website_audit", title: "Website audit completed (simulated)", related: { type: "lead", id: "led_001" }, createdAt: "2026-11-28T10:00:00.000Z", updatedAt: "2026-11-28T10:00:00.000Z" },
  { id: "act_008", type: "status_change", title: "Status changed to Meeting scheduled", related: { type: "lead", id: "led_001" }, createdAt: "2026-12-03T16:05:00.000Z", updatedAt: "2026-12-03T16:05:00.000Z" },
  { id: "act_009", type: "note", title: "Note added", description: "Prefers WhatsApp for quick questions; email for anything formal.", related: { type: "lead", id: "led_001" }, createdAt: "2026-12-04T09:30:00.000Z", updatedAt: "2026-12-04T09:30:00.000Z" },
  { id: "act_010", type: "email", title: "Outreach email logged", description: "Short intro and two portfolio links.", related: { type: "lead", id: "led_006" }, createdAt: "2026-11-20T11:00:00.000Z", updatedAt: "2026-11-20T11:00:00.000Z" },
  { id: "act_011", type: "status_change", title: "Status changed to Do not contact", description: "Replied asking not to be contacted again.", related: { type: "lead", id: "led_006" }, createdAt: "2026-11-21T09:00:00.000Z", updatedAt: "2026-11-21T09:00:00.000Z" },
];
