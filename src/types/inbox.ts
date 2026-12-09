import type { BaseEntity, ISODateString } from "./common";
import type { RelatedEntityRef } from "./task";

export type ReplySentiment = "positive" | "neutral" | "negative";

/** An inbound email reply from a lead or client. */
export interface InboxMessage extends BaseEntity {
  fromName: string;
  fromEmail: string;
  company: string;
  subject: string;
  snippet: string;
  receivedAt: ISODateString;
  sentiment: ReplySentiment;
  read: boolean;
  related?: RelatedEntityRef;
}
