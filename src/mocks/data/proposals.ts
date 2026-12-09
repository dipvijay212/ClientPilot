import type { Proposal } from "@/types";
import { generated } from "./generated";

export const mockProposals: Proposal[] = [
  { id: "pro_001", title: "Multilingual corporate website", leadId: "led_002", status: "viewed", value: { amount: 4800, currency: "USD" }, sentAt: "2026-12-01T10:00:00.000Z", createdAt: "2026-12-01T10:00:00.000Z", updatedAt: "2026-12-02T09:00:00.000Z" },
  ...generated.proposals,
];
