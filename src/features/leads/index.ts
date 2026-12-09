export { leadsService, type BulkResult, type CreateManyResult } from "./services/leads.service";
export * from "./schemas/lead.schema";
export * from "./constants";
export {
  emailKey,
  findLeadDuplicate,
  leadToCandidate,
  matchReason,
  normalizeName,
  phoneKey,
  websiteDomain,
  type DuplicateCandidate,
  type LeadDuplicateMatch,
} from "./services/lead-duplicates";
export { calculateLeadScore, getLeadScoreBreakdown, type LeadScoreBreakdown, type LeadScoreFactor } from "./services/lead-scoring";
export { canContact, getOutreachBlock, OUTREACH_ACTION_LABELS, type OutreachAction } from "./services/lead-outreach";
export { buildImportTemplateCsv, buildLeadsCsv, previewLeadImport, type ImportPreview, type ImportPreviewRow } from "./services/lead-csv";
export { advanceStatus, applyLeadFilters, DEFAULT_LEAD_FILTERS, sortLeads, type LeadFilters } from "./services/lead-filters";
export { EMPTY_LEAD_FORM, formValuesToLeadInput, leadToFormValues } from "./services/lead-form";
export { LeadsView } from "./components/leads-view";
export { LeadDetailView } from "./components/lead-detail-view";
export { LeadFormModal } from "./components/lead-form-modal";
export { LeadStatusBadge, PriorityBadge, EligibilityBadge } from "./components/lead-badges";
