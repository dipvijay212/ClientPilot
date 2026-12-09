import { mockDeals } from "@/mocks";
import { createRepository } from "@/services";
import type { Deal, DealStage, EntityId } from "@/types";

const repository = createRepository<Deal>({ resource: "deals", idPrefix: "del", seed: mockDeals });

export const dealsService = {
  ...repository,
  /** Used by the drag-and-drop pipeline board. */
  move: (id: EntityId, stage: DealStage, position: number) => repository.update(id, { stage, position }),
};
