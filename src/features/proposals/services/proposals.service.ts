import { mockProposals } from "@/mocks";
import { createRepository } from "@/services";
import type { Proposal } from "@/types";

export const proposalsService = createRepository<Proposal>({ resource: "proposals", idPrefix: "pro", seed: mockProposals });
