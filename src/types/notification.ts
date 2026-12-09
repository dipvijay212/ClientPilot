import type { BaseEntity } from "./common";

export type NotificationType = "lead" | "payment" | "task" | "ai" | "system";

export interface AppNotification extends BaseEntity {
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  href?: string;
}
