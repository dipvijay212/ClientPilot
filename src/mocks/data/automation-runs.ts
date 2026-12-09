import type { AutomationRun } from "@/types";
import { generated } from "./generated";

/** SIMULATED: automations are not executing yet. */
export const mockAutomationRuns: AutomationRun[] = [...generated.automationRuns];
