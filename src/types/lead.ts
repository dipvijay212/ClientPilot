import type { Address, BaseEntity, ContactInfo, EntityId, ISODateString, Money } from "./common";

export type LeadStatus =
  | "new"
  | "contacted"
  | "interested"
  | "qualified"
  | "proposal_sent"
  | "won"
  | "lost";

export type LeadSource =
  | "referral"
  | "linkedin"
  | "upwork"
  | "website"
  | "cold_outreach"
  | "other";

export interface Lead extends BaseEntity {
  name: string;
  company: string;
  contact: ContactInfo;
  address?: Address;
  status: LeadStatus;
  source: LeadSource;
  /** 0–100 likelihood score; produced by the (future) AI scoring service. */
  score: number;
  estimatedValue: Money;
  serviceInterest: string[];
  notes?: string;
  lastContactedAt?: ISODateString;
  nextFollowUpAt?: ISODateString;
  convertedClientId?: EntityId;
  tags: string[];
}
