import { appConfig } from "@/config";
import { mockWebsiteAudits, simulateWebsiteAudit } from "@/mocks";
import { createRepository, fail, httpClient } from "@/services";
import { sleep } from "@/lib/utils";
import type { ApiResult, EntityId, WebsiteAudit } from "@/types";

const repository = createRepository<WebsiteAudit>({ resource: "website-audits", idPrefix: "aud", seed: mockWebsiteAudits });

export const websiteAuditsService = {
  ...repository,

  async listForLead(leadId: EntityId): Promise<ApiResult<WebsiteAudit[]>> {
    const result = await repository.getAll();
    if (!result.ok) return result;
    return { ok: true, data: result.data.filter((audit) => audit.leadId === leadId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) };
  },

  /**
   * Demo: generates a simulated audit locally and makes no request to the site.
   * With a backend, the server runs the real audit.
   */
  async run(url: string, leadId?: EntityId): Promise<ApiResult<WebsiteAudit>> {
    if (!url) return fail("VALIDATION_ERROR", "Add a website before running an audit.");
    if (!appConfig.api.useMock) return httpClient.post<WebsiteAudit>("/website-audits", { url, leadId });
    await sleep(1200);
    const previous = await repository.getAll();
    const runs = previous.ok ? previous.data.filter((audit) => audit.url === url).length : 0;
    return repository.create({ url, leadId, simulated: true, ...simulateWebsiteAudit(url, runs) });
  },
};
