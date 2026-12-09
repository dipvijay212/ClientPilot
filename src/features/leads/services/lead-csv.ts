import { CONTACT_ELIGIBILITY_LABELS, LEAD_SOURCE_LABELS, LEAD_STATUS_LABELS, PRIORITY_LABELS } from "@/config";
import { formatDate, parseCsv, toCsv, unescapeCsvCell } from "@/lib/utils";
import type { ContactEligibility, CreateInput, Lead, LeadSource, LeadStatus, Priority } from "@/types";
import { CURRENCIES } from "../constants";
import { leadFormSchema, type LeadFormValues } from "../schemas/lead.schema";
import { findLeadDuplicate, leadToCandidate, matchReason } from "./lead-duplicates";
import { EMPTY_LEAD_FORM, formValuesToLeadInput } from "./lead-form";
import { calculateLeadScore } from "./lead-scoring";

type CsvField = keyof LeadFormValues;

/** Column order for export and the import template. */
const COLUMNS: { field: CsvField; header: string }[] = [
  { field: "company", header: "Business name" },
  { field: "name", header: "Contact person" },
  { field: "email", header: "Public business email" },
  { field: "phone", header: "Business phone" },
  { field: "website", header: "Website" },
  { field: "industry", header: "Industry" },
  { field: "street", header: "Address" },
  { field: "city", header: "City" },
  { field: "state", header: "State" },
  { field: "country", header: "Country" },
  { field: "source", header: "Lead source" },
  { field: "score", header: "Lead score" },
  { field: "priority", header: "Priority" },
  { field: "estimatedValue", header: "Estimated deal value" },
  { field: "currency", header: "Currency" },
  { field: "recommendedService", header: "Recommended service" },
  { field: "status", header: "Status" },
  { field: "contactEligibility", header: "Contact eligibility" },
  { field: "notes", header: "Notes" },
  { field: "tags", header: "Tags" },
  { field: "lastContactedAt", header: "Last contacted" },
  { field: "nextFollowUpAt", header: "Next follow-up" },
];

const FIELD_LABELS = Object.fromEntries(COLUMNS.map((column) => [column.field, column.header])) as Record<CsvField, string>;

const normalizeKey = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

const HEADER_ALIASES: Record<string, CsvField> = Object.fromEntries(
  (
    [
      ...COLUMNS.map((column) => [column.header, column.field] as const),
      ...COLUMNS.map((column) => [column.field, column.field] as const),
      ["company", "company"],
      ["business", "company"],
      ["contact", "name"],
      ["contact name", "name"],
      ["name", "name"],
      ["email", "email"],
      ["business email", "email"],
      ["phone", "phone"],
      ["telephone", "phone"],
      ["url", "website"],
      ["street", "street"],
      ["region", "state"],
      ["source", "source"],
      ["score", "score"],
      ["value", "estimatedValue"],
      ["deal value", "estimatedValue"],
      ["estimated value", "estimatedValue"],
      ["service", "recommendedService"],
      ["eligibility", "contactEligibility"],
      ["last contacted date", "lastContactedAt"],
      ["next follow-up date", "nextFollowUpAt"],
      ["follow-up", "nextFollowUpAt"],
    ] as const
  ).map(([alias, field]) => [normalizeKey(alias), field]),
);

/** Ignored on import (set by the system). */
const IGNORED_HEADERS = new Set(["created", "createddate", "createdat", "id"]);

export function buildLeadsCsv(leads: readonly Lead[]): string {
  return toCsv([
    [...COLUMNS.map((column) => column.header), "Created"],
    ...leads.map((lead) => [
      lead.company,
      lead.name,
      lead.contact.email ?? "",
      lead.contact.phone ?? "",
      lead.contact.website ?? "",
      lead.industry ?? "",
      lead.address?.street ?? "",
      lead.address?.city ?? "",
      lead.address?.state ?? "",
      lead.address?.country ?? "",
      LEAD_SOURCE_LABELS[lead.source],
      lead.score,
      PRIORITY_LABELS[lead.priority],
      lead.estimatedValue.amount,
      lead.estimatedValue.currency,
      lead.recommendedService ?? "",
      LEAD_STATUS_LABELS[lead.status],
      CONTACT_ELIGIBILITY_LABELS[lead.contactEligibility],
      lead.notes ?? "",
      lead.tags.join("; "),
      lead.lastContactedAt ? formatDate(lead.lastContactedAt, "yyyy-MM-dd HH:mm") : "",
      lead.nextFollowUpAt ? formatDate(lead.nextFollowUpAt, "yyyy-MM-dd HH:mm") : "",
      formatDate(lead.createdAt, "yyyy-MM-dd HH:mm"),
    ]),
  ]);
}

export function buildImportTemplateCsv(): string {
  return toCsv([
    COLUMNS.map((column) => column.header),
    ["Example Bakery", "Jane Doe", "hello@examplebakery.example", "+1 555-0199", "https://examplebakery.example", "Food & beverage", "12 Market Street", "Austin", "Texas", "United States", "Referral", "", "High", "2500", "USD", "Website redesign", "New", "Eligible", "Met at a local event", "bakery; local", "", "2026-12-20 10:00"],
  ]);
}

/** Matches an enum by key ("proposal_ready") or label ("Proposal ready"). */
function lookup<K extends string>(value: string, labels: Record<K, string>): K | null {
  const key = normalizeKey(value);
  for (const option of Object.keys(labels) as K[]) {
    if (normalizeKey(option) === key || normalizeKey(labels[option]) === key) return option;
  }
  return null;
}

export type ImportRowStatus = "valid" | "duplicate" | "invalid";

export interface ImportPreviewRow {
  /** 1-based line number in the file (header is line 1). */
  line: number;
  status: ImportRowStatus;
  company: string;
  input?: CreateInput<Lead>;
  errors: string[];
  duplicate?: { name: string; reason: string; inFile: boolean };
}

export interface ImportPreview {
  rows: ImportPreviewRow[];
  mappedHeaders: { header: string; field: string }[];
  ignoredHeaders: string[];
  /** Fatal problem with the file as a whole. */
  fileError?: string;
}

export const MAX_IMPORT_ROWS = 1000;

/** Parse, validate and de-duplicate a CSV of leads. Nothing is saved here. */
export function previewLeadImport(text: string, existing: readonly Lead[]): ImportPreview {
  const table = parseCsv(text);
  const [header, ...body] = table;
  if (!header) return { rows: [], mappedHeaders: [], ignoredHeaders: [], fileError: "The file is empty." };

  const fields = header.map((cell) => HEADER_ALIASES[normalizeKey(cell)] ?? null);
  const mappedHeaders = header.flatMap((cell, index) => {
    const field = fields[index];
    return field ? [{ header: cell.trim(), field: FIELD_LABELS[field] }] : [];
  });
  const ignoredHeaders = header
    .filter((cell, index) => !fields[index] && cell.trim() !== "" && !IGNORED_HEADERS.has(normalizeKey(cell)))
    .map((cell) => cell.trim());
  if (!fields.includes("company")) {
    return { rows: [], mappedHeaders, ignoredHeaders, fileError: "No “Business name” column found. Download the template to see the expected columns." };
  }
  if (body.length > MAX_IMPORT_ROWS) {
    return { rows: [], mappedHeaders, ignoredHeaders, fileError: `The file has ${body.length} rows. Import at most ${MAX_IMPORT_ROWS} at a time.` };
  }

  const accepted: CreateInput<Lead>[] = [];
  const rows = body.map((cells, rowIndex): ImportPreviewRow => {
    const line = rowIndex + 2;
    const cell = (field: CsvField) => {
      const index = fields.indexOf(field);
      return index === -1 ? "" : unescapeCsvCell(cells[index]?.trim() ?? "");
    };
    const errors: string[] = [];

    const enumCell = <K extends string>(field: CsvField, labels: Record<K, string>, fallback: K): K => {
      const raw = cell(field);
      if (!raw) return fallback;
      const match = lookup(raw, labels);
      if (!match) errors.push(`${FIELD_LABELS[field]}: unknown value “${raw}”`);
      return match ?? fallback;
    };
    const numberCell = (field: CsvField, fallback: number) => {
      const raw = cell(field).replace(/[,\s]/g, "");
      if (!raw) return fallback;
      const value = Number(raw);
      if (Number.isNaN(value)) errors.push(`${FIELD_LABELS[field]}: “${cell(field)}” is not a number`);
      return Number.isNaN(value) ? fallback : value;
    };

    const status = enumCell<LeadStatus>("status", LEAD_STATUS_LABELS, "new");
    const currencyRaw = cell("currency").toUpperCase();
    const currency = CURRENCIES.find((code) => code === currencyRaw);
    if (currencyRaw && !currency) errors.push(`Currency: unsupported “${cell("currency")}”`);

    const values: LeadFormValues = {
      ...EMPTY_LEAD_FORM,
      company: cell("company"),
      name: cell("name"),
      email: cell("email"),
      phone: cell("phone"),
      website: cell("website"),
      industry: cell("industry"),
      street: cell("street"),
      city: cell("city"),
      state: cell("state"),
      country: cell("country"),
      source: enumCell<LeadSource>("source", LEAD_SOURCE_LABELS, "csv_import"),
      score: numberCell("score", 0),
      priority: enumCell<Priority>("priority", PRIORITY_LABELS, "medium"),
      estimatedValue: numberCell("estimatedValue", 0),
      currency: currency ?? "USD",
      recommendedService: cell("recommendedService"),
      status,
      // Imported data is unverified unless the file says otherwise; Do not contact is always Not eligible.
      contactEligibility: status === "do_not_contact" ? "not_eligible" : enumCell<ContactEligibility>("contactEligibility", CONTACT_ELIGIBILITY_LABELS, "needs_review"),
      notes: cell("notes"),
      tags: cell("tags"),
      lastContactedAt: cell("lastContactedAt"),
      nextFollowUpAt: cell("nextFollowUpAt"),
    };

    const parsed = leadFormSchema.safeParse(values);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        const label = typeof field === "string" && field in FIELD_LABELS ? FIELD_LABELS[field as CsvField] : "Row";
        errors.push(`${label}: ${issue.message}`);
      }
    }
    if (errors.length > 0 || !parsed.success) return { line, status: "invalid", company: values.company, errors };

    const input = formValuesToLeadInput(parsed.data);
    if (!cell("score")) input.score = calculateLeadScore(input).score;

    const candidate = leadToCandidate(input);
    const existingMatch = findLeadDuplicate(candidate, existing);
    if (existingMatch) {
      return { line, status: "duplicate", company: input.company, input, errors: [], duplicate: { name: existingMatch.name, reason: existingMatch.reason, inFile: false } };
    }
    for (const earlier of accepted) {
      const reason = matchReason(candidate, leadToCandidate(earlier));
      if (reason) return { line, status: "duplicate", company: input.company, input, errors: [], duplicate: { name: earlier.company, reason, inFile: true } };
    }
    accepted.push(input);
    return { line, status: "valid", company: input.company, input, errors: [] };
  });

  return { rows, mappedHeaders, ignoredHeaders };
}
