import type { EntityId, Lead } from "@/types";

const COMPANY_SUFFIXES = /\b(the|pvt|private|ltd|limited|llc|inc|co|company|and|&)\b/g;

export function normalizeName(value: string): string {
  return value.toLowerCase().replace(/[^\p{L}\p{N}&\s]/gu, " ").replace(COMPANY_SUFFIXES, " ").replace(/\s+/g, " ").trim();
}

export function websiteDomain(url: string | undefined): string | null {
  if (!url) return null;
  try {
    const host = new URL(url.includes("://") ? url : `https://${url}`).hostname.toLowerCase();
    return host.replace(/^www\./, "") || null;
  } catch {
    return null;
  }
}

/** Last 10 digits, so "+91 98765 43210" and "098765 43210" match. */
export function phoneKey(phone: string | undefined): string | null {
  const digits = phone?.replace(/\D/g, "") ?? "";
  return digits.length >= 7 ? digits.slice(-10) : null;
}

export function emailKey(email: string | undefined): string | null {
  const value = email?.trim().toLowerCase();
  return value ? value : null;
}

export interface DuplicateCandidate {
  name: string;
  city?: string;
  website?: string;
  email?: string;
  phone?: string;
  externalId?: string;
}

/** The first reason two records look like the same business, or null. */
export function matchReason(a: DuplicateCandidate, b: DuplicateCandidate): string | null {
  if (a.externalId && a.externalId === b.externalId) return "Same source record";
  const domain = websiteDomain(a.website);
  if (domain && domain === websiteDomain(b.website)) return `Same website (${domain})`;
  const email = emailKey(a.email);
  if (email && email === emailKey(b.email)) return "Same email address";
  const phone = phoneKey(a.phone);
  if (phone && phone === phoneKey(b.phone)) return "Same phone number";
  const name = normalizeName(a.name);
  if (name && name === normalizeName(b.name) && a.city && a.city.toLowerCase() === b.city?.toLowerCase()) {
    return "Same name in the same city";
  }
  return null;
}

export function leadToCandidate(lead: Pick<Lead, "company" | "address" | "contact" | "discovery">): DuplicateCandidate {
  return {
    name: lead.company,
    city: lead.address?.city,
    website: lead.contact.website,
    email: lead.contact.email,
    phone: lead.contact.phone,
    externalId: lead.discovery?.externalId,
  };
}

export interface LeadDuplicateMatch {
  leadId: EntityId;
  name: string;
  reason: string;
  sameRecord: boolean;
}

/** First saved lead that looks like the candidate. Pass `excludeId` when editing a lead. */
export function findLeadDuplicate(candidate: DuplicateCandidate, leads: readonly Lead[], excludeId?: EntityId): LeadDuplicateMatch | undefined {
  for (const lead of leads) {
    if (lead.id === excludeId) continue;
    const reason = matchReason(candidate, leadToCandidate(lead));
    if (reason) {
      return {
        leadId: lead.id,
        name: lead.company,
        reason,
        sameRecord: Boolean(candidate.externalId && candidate.externalId === lead.discovery?.externalId),
      };
    }
  }
  return undefined;
}
