import { clientsService } from "@/features/clients/services/clients.service";
import { aiJobsService } from "@/features/ai-agents/services/ai-agents.service";
import { automationRunsService } from "@/features/automations/services/automations.service";
import { inboxService } from "@/features/inbox/services/inbox.service";
import { invoicesService } from "@/features/invoices/services/invoices.service";
import { leadsService } from "@/features/leads/services/leads.service";
import { meetingsService } from "@/features/meetings/services/meetings.service";
import { projectsService } from "@/features/projects/services/projects.service";
import { proposalsService } from "@/features/proposals/services/proposals.service";
import { ok } from "@/services/api/result";
import { getSystemStatus } from "@/services/system-status.service";
import type { ApiResult } from "@/types";
import type { DashboardCollections, DashboardData, DateRangeId, SystemStatusData } from "../types";
import { buildDashboard } from "./dashboard.metrics";

async function loadCollections(): Promise<ApiResult<DashboardCollections>> {
  const [leads, clients, projects, invoices, proposals, meetings, messages, aiJobs, automationRuns] = await Promise.all([
    leadsService.getAll(),
    clientsService.getAll(),
    projectsService.getAll(),
    invoicesService.getAll(),
    proposalsService.getAll(),
    meetingsService.getAll(),
    inboxService.getAll(),
    aiJobsService.getAll(),
    automationRunsService.getAll(),
  ]);
  for (const result of [leads, clients, projects, invoices, proposals, meetings, messages, aiJobs, automationRuns]) {
    if (!result.ok) return result;
  }
  // Unreachable after the loop above; repeated so TypeScript narrows each result.
  if (!leads.ok || !clients.ok || !projects.ok || !invoices.ok || !proposals.ok || !meetings.ok || !messages.ok || !aiJobs.ok || !automationRuns.ok) {
    return { ok: false, error: { code: "UNKNOWN", message: "Failed to load dashboard data." } };
  }
  return ok({
    leads: leads.data,
    clients: clients.data,
    projects: projects.data,
    invoices: invoices.data,
    proposals: proposals.data,
    meetings: meetings.data,
    messages: messages.data,
    aiJobs: aiJobs.data,
    automationRuns: automationRuns.data,
  });
}

/**
 * Loads all collections and derives the dashboard for a date range.
 * Becomes a single backend endpoint (GET /dashboard?range=30d) later.
 */
export async function getDashboardData(rangeId: DateRangeId): Promise<ApiResult<DashboardData>> {
  const collections = await loadCollections();
  if (!collections.ok) return collections;
  return ok(buildDashboard(collections.data, rangeId, new Date()));
}

export async function getDashboardSystemStatus(pendingAiJobs: number, lastSyncedAt: string): Promise<SystemStatusData> {
  return { services: await getSystemStatus(), pendingAiJobs, lastSyncedAt };
}
