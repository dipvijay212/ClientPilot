import type { BaseEntity, ISODateString } from "./common";
import type { RelatedEntityRef } from "./task";

export type AiAgentId =
  | "lead_finder"
  | "website_auditor"
  | "proposal_writer"
  | "outreach_writer"
  | "follow_up_assistant"
  | "reporting";

export type AiJobStatus = "queued" | "running" | "completed" | "failed";

/** A unit of work handled by an AI agent (executed by the local AI worker). */
export interface AiJob extends BaseEntity {
  agent: AiAgentId;
  title: string;
  status: AiJobStatus;
  summary?: string;
  completedAt?: ISODateString;
  related?: RelatedEntityRef;
}
