import type { BaseEntity, ISODateString } from "./common";

export type AutomationRunStatus = "success" | "failed" | "skipped";

export interface AutomationRun extends BaseEntity {
  automationName: string;
  trigger: "schedule" | "event" | "manual";
  status: AutomationRunStatus;
  startedAt: ISODateString;
  durationMs: number;
  itemsProcessed: number;
  error?: string;
}
