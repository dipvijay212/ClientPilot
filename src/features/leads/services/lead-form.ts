import { format, isValid, parseISO } from "date-fns";
import type { CreateInput, Lead } from "@/types";
import { parseTags, type LeadFormValues } from "../schemas/lead.schema";

export function toLocalInput(iso: string | undefined): string {
  if (!iso) return "";
  const date = parseISO(iso);
  return isValid(date) ? format(date, "yyyy-MM-dd'T'HH:mm") : "";
}

export function fromLocalInput(value: string): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export const EMPTY_LEAD_FORM: LeadFormValues = {
  company: "",
  name: "",
  email: "",
  phone: "",
  website: "",
  industry: "",
  street: "",
  city: "",
  state: "",
  country: "",
  source: "other",
  score: 50,
  priority: "medium",
  estimatedValue: 0,
  currency: "USD",
  recommendedService: "",
  status: "new",
  contactEligibility: "eligible",
  notes: "",
  tags: "",
  lastContactedAt: "",
  nextFollowUpAt: "",
};

export function leadToFormValues(lead: Lead): LeadFormValues {
  return {
    company: lead.company,
    name: lead.name,
    email: lead.contact.email ?? "",
    phone: lead.contact.phone ?? "",
    website: lead.contact.website ?? "",
    industry: lead.industry ?? "",
    street: lead.address?.street ?? "",
    city: lead.address?.city ?? "",
    state: lead.address?.state ?? "",
    country: lead.address?.country ?? "",
    source: lead.source,
    score: lead.score,
    priority: lead.priority,
    estimatedValue: lead.estimatedValue.amount,
    currency: lead.estimatedValue.currency,
    recommendedService: lead.recommendedService ?? "",
    status: lead.status,
    contactEligibility: lead.contactEligibility,
    notes: lead.notes ?? "",
    tags: lead.tags.join(", "),
    lastContactedAt: toLocalInput(lead.lastContactedAt),
    nextFollowUpAt: toLocalInput(lead.nextFollowUpAt),
  };
}

const orUndefined = (value: string) => value || undefined;

/**
 * Form values → lead fields. Optional fields are set to `undefined` (not
 * omitted) so clearing a field in the edit form removes it on update.
 */
export function formValuesToLeadInput(values: LeadFormValues, existing?: Lead): CreateInput<Lead> {
  return {
    name: values.name,
    company: values.company,
    contact: {
      email: orUndefined(values.email),
      phone: orUndefined(values.phone),
      website: orUndefined(values.website),
      linkedinUrl: existing?.contact.linkedinUrl,
    },
    address: {
      street: orUndefined(values.street),
      city: orUndefined(values.city),
      state: orUndefined(values.state),
      country: values.country,
    },
    industry: orUndefined(values.industry),
    status: values.status,
    source: values.source,
    score: values.score,
    priority: values.priority,
    estimatedValue: { amount: values.estimatedValue, currency: values.currency },
    recommendedService: orUndefined(values.recommendedService),
    serviceInterest: values.recommendedService
      ? [values.recommendedService, ...(existing?.serviceInterest ?? []).filter((item) => item !== values.recommendedService)]
      : (existing?.serviceInterest ?? []),
    contactEligibility: values.contactEligibility,
    notes: orUndefined(values.notes),
    tags: parseTags(values.tags),
    lastContactedAt: fromLocalInput(values.lastContactedAt),
    nextFollowUpAt: fromLocalInput(values.nextFollowUpAt),
    convertedClientId: existing?.convertedClientId,
    discovery: existing?.discovery,
  };
}
