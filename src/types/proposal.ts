import type { BaseEntity, EntityId, ISODateString, Money } from "./common";

export type ProposalStatus = "draft" | "sent" | "viewed" | "accepted" | "rejected";

export interface Proposal extends BaseEntity {
  title: string;
  leadId?: EntityId;
  clientId?: EntityId;
  status: ProposalStatus;
  value: Money;
  sentAt?: ISODateString;
  respondedAt?: ISODateString;
}
