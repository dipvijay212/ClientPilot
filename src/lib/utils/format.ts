import { format, formatDistanceToNow, isValid, parseISO } from "date-fns";
import { appConfig } from "@/config";
import type { CurrencyCode, ISODateString, Money } from "@/types";

export function formatCurrency(
  value: Money | number,
  currency: CurrencyCode = appConfig.locale.defaultCurrency,
): string {
  const amount = typeof value === "number" ? value : value.amount;
  const code = typeof value === "number" ? currency : value.currency;
  return new Intl.NumberFormat(appConfig.locale.language, {
    style: "currency",
    currency: code,
    maximumFractionDigits: 0,
  }).format(amount);
}

function toDate(value: ISODateString | Date): Date | null {
  const date = typeof value === "string" ? parseISO(value) : value;
  return isValid(date) ? date : null;
}

export function formatDate(
  value: ISODateString | Date,
  pattern: string = appConfig.locale.dateFormat,
): string {
  const date = toDate(value);
  return date ? format(date, pattern) : "—";
}

export function formatRelative(value: ISODateString | Date): string {
  const date = toDate(value);
  return date ? formatDistanceToNow(date, { addSuffix: true }) : "—";
}

export function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}
