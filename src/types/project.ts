import type { BaseEntity, EntityId, ISODateString, Money } from "./common";

export type ProjectStatus =
  | "planning"
  | "in_progress"
  | "review"
  | "completed"
  | "on_hold";

export interface Project extends BaseEntity {
  name: string;
  clientId: EntityId;
  status: ProjectStatus;
  budget: Money;
  /** 0–100 */
  progress: number;
  startDate: ISODateString;
  dueDate: ISODateString;
  techStack: string[];
  description?: string;
}
