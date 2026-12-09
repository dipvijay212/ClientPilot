import type { BaseEntity } from "./common";
import type { RelatedEntityRef } from "./task";

export type ActivityType =
  | "note"
  | "email"
  | "call"
  | "meeting"
  | "status_change"
  | "invoice_sent"
  | "payment_received"
  | "ai_suggestion"
  | "lead_created"
  | "lead_updated"
  | "follow_up"
  | "proposal"
  | "website_audit"
  | "converted";

export interface Activity extends BaseEntity {
  type: ActivityType;
  title: string;
  description?: string;
  related?: RelatedEntityRef;
}
