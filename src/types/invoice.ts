import type { BaseEntity, CurrencyCode, EntityId, ISODateString } from "./common";

export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue" | "cancelled";

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Invoice extends BaseEntity {
  number: string;
  clientId: EntityId;
  projectId?: EntityId;
  status: InvoiceStatus;
  currency: CurrencyCode;
  lineItems: InvoiceLineItem[];
  /** Percentage, e.g. 18 for 18%. */
  taxRate: number;
  issueDate: ISODateString;
  dueDate: ISODateString;
  paidAt?: ISODateString;
  notes?: string;
}
