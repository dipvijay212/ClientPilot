import type { BaseEntity, EntityId, ISODateString, Priority } from "./common";

export type TaskStatus = "todo" | "in_progress" | "done";

export type RelatedEntityType = "lead" | "client" | "deal" | "project" | "invoice";

export interface RelatedEntityRef {
  type: RelatedEntityType;
  id: EntityId;
}

export interface Task extends BaseEntity {
  title: string;
  description?: string;
  status: TaskStatus;
  priority: Priority;
  dueDate?: ISODateString;
  related?: RelatedEntityRef;
  /** Sort position inside its status column (used by drag and drop). */
  position: number;
}
