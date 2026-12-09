import { mockLeads } from "@/mocks";
import { createRepository, fail, ok } from "@/services";
import type { ApiResult, CreateInput, EntityId, Lead, LeadStatus, UpdateInput } from "@/types";

const repository = createRepository<Lead>({ resource: "leads", idPrefix: "led", seed: mockLeads });

export interface CreateManyResult {
  created: Lead[];
  failed: number;
}

export interface BulkResult<T> {
  succeeded: T[];
  failed: number;
}

/**
 * Business rules applied to every write:
 * "Do not contact" always means Not eligible and no scheduled follow-up.
 */
function enforceRules<T extends UpdateInput<Lead>>(input: T): T {
  if (input.status === "do_not_contact") {
    return { ...input, contactEligibility: "not_eligible", nextFollowUpAt: undefined };
  }
  if (input.contactEligibility === "not_eligible" && "nextFollowUpAt" in input) {
    return { ...input, nextFollowUpAt: undefined };
  }
  return input;
}

async function settle<T>(calls: Promise<ApiResult<T>>[]): Promise<ApiResult<BulkResult<T>>> {
  const results = await Promise.all(calls);
  const succeeded = results.flatMap((result) => (result.ok ? [result.data] : []));
  const firstError = results.find((result) => !result.ok);
  if (succeeded.length === 0 && firstError && !firstError.ok) return firstError;
  return ok({ succeeded, failed: results.length - succeeded.length });
}

export const leadsService = {
  ...repository,
  create: (input: CreateInput<Lead>) => repository.create(enforceRules(input)),
  update: (id: EntityId, input: UpdateInput<Lead>) => repository.update(id, enforceRules(input)),
  updateStatus: (id: EntityId, status: LeadStatus) => repository.update(id, enforceRules({ status })),

  /** Create several leads. Succeeds when at least one is saved; reports how many failed. */
  async createMany(inputs: readonly CreateInput<Lead>[]): Promise<ApiResult<CreateManyResult>> {
    if (inputs.length === 0) return ok({ created: [], failed: 0 });
    const result = await settle(inputs.map((input) => repository.create(enforceRules(input))));
    if (!result.ok) return result;
    if (result.data.succeeded.length === 0) return fail("UNKNOWN", "No leads were saved.");
    return ok({ created: result.data.succeeded, failed: result.data.failed });
  },

  updateMany: (updates: readonly { id: EntityId; input: UpdateInput<Lead> }[]) =>
    settle(updates.map(({ id, input }) => repository.update(id, enforceRules(input)))),

  removeMany: (ids: readonly EntityId[]) => settle(ids.map((id) => repository.remove(id))),
};
