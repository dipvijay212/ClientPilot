"use client";

import { useCallback, useEffect, useState } from "react";
import { meetingsService } from "@/features/meetings";
import { proposalsService } from "@/features/proposals";
import { websiteAuditsService } from "@/features/website-audits";
import type { EntityId, Meeting, Proposal, WebsiteAudit } from "@/types";

interface RelatedData {
  proposals: Proposal[];
  meetings: Meeting[];
  audits: WebsiteAudit[];
}

const newestFirst = <T extends { createdAt: string }>(items: T[]) => [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

async function fetchRelated(leadId: EntityId): Promise<{ data: RelatedData; error: string | null }> {
  const [proposals, meetings, audits] = await Promise.all([proposalsService.getAll(), meetingsService.getAll(), websiteAuditsService.listForLead(leadId)]);
  const error = [proposals, meetings, audits].find((result) => !result.ok);
  return {
    data: {
      proposals: proposals.ok ? newestFirst(proposals.data.filter((item) => item.leadId === leadId)) : [],
      meetings: meetings.ok ? [...meetings.data.filter((item) => item.related?.type === "lead" && item.related.id === leadId)].sort((a, b) => b.startAt.localeCompare(a.startAt)) : [],
      audits: audits.ok ? audits.data : [],
    },
    error: error && !error.ok ? error.error.message : null,
  };
}

/** Proposals, meetings and website audits for one lead. */
export function useLeadRelated(leadId: EntityId) {
  const [state, setState] = useState<RelatedData & { loading: boolean; error: string | null }>({ proposals: [], meetings: [], audits: [], loading: true, error: null });

  useEffect(() => {
    let active = true;
    void fetchRelated(leadId).then(({ data, error }) => {
      if (active) setState({ ...data, loading: false, error });
    });
    return () => {
      active = false;
    };
  }, [leadId]);

  const reload = useCallback(async () => {
    const { data, error } = await fetchRelated(leadId);
    setState({ ...data, loading: false, error });
  }, [leadId]);

  return { ...state, reload };
}
