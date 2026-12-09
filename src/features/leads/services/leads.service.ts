import { mockLeads } from "@/mocks";
import { createRepository } from "@/services";
import type { EntityId, Lead, LeadStatus } from "@/types";

const repository = createRepository<Lead>({ resource: "leads", idPrefix: "led", seed: mockLeads });

export const leadsService = {
  ...repository,
  updateStatus: (id: EntityId, status: LeadStatus) => repository.update(id, { status }),
};
