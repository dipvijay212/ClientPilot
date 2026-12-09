/** Shared primitive and base types used across every feature. */

/** ISO-8601 date-time string, e.g. "2026-12-09T10:30:00.000Z". */
export type ISODateString = string;

/** Opaque identifier for every persisted entity. */
export type EntityId = string;

/** Fields every persisted entity carries. */
export interface BaseEntity {
  id: EntityId;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

/** Payload for creating an entity: server/mock layer fills the base fields. */
export type CreateInput<T extends BaseEntity> = Omit<T, keyof BaseEntity>;

/** Payload for updating an entity: every non-base field is optional. */
export type UpdateInput<T extends BaseEntity> = Partial<CreateInput<T>>;

export type CurrencyCode = "USD" | "EUR" | "GBP" | "INR" | "AUD" | "CAD";

export interface Money {
  amount: number;
  currency: CurrencyCode;
}

export type Priority = "low" | "medium" | "high" | "urgent";

export type ThemePreference = "light" | "dark" | "system";

export type ResolvedTheme = "light" | "dark";

export interface ContactInfo {
  /** Optional: discovered businesses often publish no email address. */
  email?: string;
  phone?: string;
  website?: string;
  linkedinUrl?: string;
}

export interface Address {
  street?: string;
  city?: string;
  state?: string;
  country: string;
  timezone?: string;
}

export type SortDirection = "asc" | "desc";
