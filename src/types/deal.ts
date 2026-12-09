import type { BaseEntity, EntityId, ISODateString, Money } from "./common";

export type DealStage =
  | "discovery"
  | "proposal"
  | "negotiation"
  | "closed_won"
  | "closed_lost";

export interface Deal extends BaseEntity {
  title: string;
  clientId?: EntityId;
  leadId?: EntityId;
  stage: DealStage;
  value: Money;
  /** 0–100 */
  probability: number;
  expectedCloseDate: ISODateString;
  /** Sort position inside its pipeline column (used by drag and drop). */
  position: number;
  notes?: string;
}
