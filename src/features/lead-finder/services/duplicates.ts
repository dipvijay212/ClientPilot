import { findLeadDuplicate as findSavedLead, matchReason, type DuplicateCandidate } from "@/features/leads";
import type { Lead } from "@/types";
import type { AnnotatedBusiness, DiscoveredBusiness, DuplicateMatch } from "../types";

export function businessToCandidate(business: DiscoveredBusiness): DuplicateCandidate {
  return {
    name: business.name,
    city: business.location.city,
    website: business.website,
    email: business.email,
    phone: business.phone,
    externalId: business.externalId,
  };
}

export function findLeadDuplicate(candidate: DuplicateCandidate, leads: readonly Lead[]): DuplicateMatch | undefined {
  const match = findSavedLead(candidate, leads);
  return match ? { kind: "lead", ...match } : undefined;
}

/**
 * Marks each result that matches a saved lead, or an earlier result in the
 * same list (e.g. two branches sharing a website). Results that are not
 * duplicates are "eligible" to save.
 */
export function annotateDuplicates(results: readonly DiscoveredBusiness[], leads: readonly Lead[]): AnnotatedBusiness[] {
  const seen: { business: DiscoveredBusiness; candidate: DuplicateCandidate }[] = [];
  return results.map((business) => {
    const candidate = businessToCandidate(business);
    let duplicate: DuplicateMatch | undefined = findLeadDuplicate(candidate, leads);
    if (!duplicate) {
      for (const earlier of seen) {
        const reason = matchReason(candidate, earlier.candidate);
        if (reason) {
          duplicate = { kind: "result", resultId: earlier.business.id, name: earlier.business.name, reason };
          break;
        }
      }
    }
    seen.push({ business, candidate });
    return duplicate ? { ...business, duplicate } : { ...business };
  });
}

export const isEligible = (business: AnnotatedBusiness): boolean => !business.duplicate;
