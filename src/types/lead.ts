import type { LeadDiscovery } from "./lead-discovery";
import type { Address, BaseEntity, ContactInfo, EntityId, ISODateString, Money, Priority } from "./common";

export type LeadStatus =
  | "new"
  | "researching"
  | "qualified"
  | "proposal_ready"
  | "contacted"
  | "replied"
  | "interested"
  | "meeting_scheduled"
  | "negotiation"
  | "converted"
  | "rejected"
  | "inactive"
  | "do_not_contact";

export type LeadSource =
  | "referral"
  | "linkedin"
  | "upwork"
  | "website"
  | "cold_outreach"
  | "lead_finder"
  | "csv_import"
  | "other";

/**
 * Whether outreach is allowed.
 * - eligible: public business contact details, fine to contact
 * - needs_review: data is unverified (e.g. discovered); check before contacting
 * - not_eligible: must not be contacted (always the case for "do_not_contact")
 */
export type ContactEligibility = "eligible" | "needs_review" | "not_eligible";

export interface Lead extends BaseEntity {
  /** Contact person. Empty when no person is known yet. */
  name: string;
  /** Business name. */
  company: string;
  contact: ContactInfo;
  address?: Address;
  industry?: string;
  status: LeadStatus;
  source: LeadSource;
  /** 0–100 likelihood score. See the leads feature for the breakdown. */
  score: number;
  priority: Priority;
  estimatedValue: Money;
  recommendedService?: string;
  serviceInterest: string[];
  contactEligibility: ContactEligibility;
  notes?: string;
  lastContactedAt?: ISODateString;
  nextFollowUpAt?: ISODateString;
  convertedClientId?: EntityId;
  tags: string[];
  /** Present when the lead came from Lead Finder (discovered or added there manually). */
  discovery?: LeadDiscovery;
}
