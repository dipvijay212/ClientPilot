import type { BaseEntity, CurrencyCode } from "./common";

export type UserRole = "owner" | "assistant";

export interface User extends BaseEntity {
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  title: string;
  defaultCurrency: CurrencyCode;
  hourlyRate: number;
}
