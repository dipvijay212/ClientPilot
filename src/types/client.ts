import type { Address, BaseEntity, ContactInfo, Money } from "./common";

export type ClientStatus = "active" | "inactive" | "churned";

export interface Client extends BaseEntity {
  name: string;
  company: string;
  contact: ContactInfo;
  address: Address;
  status: ClientStatus;
  industry: string;
  lifetimeValue: Money;
  notes?: string;
  tags: string[];
}
