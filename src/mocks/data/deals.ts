import type { Deal } from "@/types";

export const mockDeals: Deal[] = [
  { id: "del_001", title: "Peak Fitness booking platform", leadId: "led_001", stage: "discovery", value: { amount: 6500, currency: "USD" }, probability: 40, expectedCloseDate: "2026-12-20T00:00:00.000Z", position: 0, createdAt: "2026-11-26T10:00:00.000Z", updatedAt: "2026-12-03T16:00:00.000Z" },
  { id: "del_002", title: "Weber Law multilingual site", leadId: "led_002", stage: "proposal", value: { amount: 4800, currency: "USD" }, probability: 60, expectedCloseDate: "2026-12-15T00:00:00.000Z", position: 0, createdAt: "2026-11-20T10:00:00.000Z", updatedAt: "2026-12-01T10:00:00.000Z" },
  { id: "del_003", title: "Brightleaf Q1 retainer", clientId: "cli_001", stage: "negotiation", value: { amount: 7200, currency: "USD" }, probability: 80, expectedCloseDate: "2026-12-31T00:00:00.000Z", position: 0, createdAt: "2026-11-10T10:00:00.000Z", updatedAt: "2026-12-04T10:00:00.000Z" },
  { id: "del_004", title: "Northwind SEO sprint", clientId: "cli_002", stage: "closed_won", value: { amount: 2400, currency: "USD" }, probability: 100, expectedCloseDate: "2026-11-15T00:00:00.000Z", position: 0, createdAt: "2026-10-28T10:00:00.000Z", updatedAt: "2026-11-15T10:00:00.000Z" },
];
