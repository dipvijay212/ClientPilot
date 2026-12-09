import { mockAutomationRuns } from "@/mocks";
import { createRepository } from "@/services";
import type { AutomationRun } from "@/types";

export const automationRunsService = createRepository<AutomationRun>({ resource: "automation-runs", idPrefix: "run", seed: mockAutomationRuns });
