"use client";

import { RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { downloadFile, toCsv } from "@/lib/utils";
import { resetMockData } from "@/services/mock/local-storage-repository";
import { useAuthStore } from "@/store/auth.store";
import type { ApiError } from "@/types";
import { DEFAULT_RANGE } from "../services/dashboard.metrics";
import { buildDashboardReport } from "../services/dashboard.report";
import { getDashboardData, getDashboardSystemStatus } from "../services/dashboard.service";
import type { DashboardData, DateRangeId, SystemStatusData } from "../types";
import {
  ClientAcquisitionCard,
  LeadFunnelCard,
  LeadSourcesCard,
  ProjectStatusCard,
  ProposalAcceptanceCard,
  RevenueTrendCard,
} from "./dashboard-charts";
import { DashboardHeader } from "./dashboard-header";
import {
  ActiveProjectsCard,
  AiActivityCard,
  AutomationHistoryCard,
  FollowUpsCard,
  MeetingsCard,
  PendingInvoicesCard,
  RecentLeadsCard,
  RepliesCard,
} from "./dashboard-lists";
import { DashboardSkeleton } from "./dashboard-skeleton";
import { KpiGrid } from "./kpi-grid";
import { SystemStatusCard } from "./system-status-card";

export function DashboardView() {
  const user = useAuthStore((state) => state.session?.user);
  const firstName = user?.name.split(" ")[0] ?? "there";

  const [rangeId, setRangeId] = useState<DateRangeId>(DEFAULT_RANGE);
  const [data, setData] = useState<DashboardData | null>(null);
  const [system, setSystem] = useState<SystemStatusData | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const requestId = useRef(0);

  /** Loads data for a range. State is only set in the promise callback (safe to start from effects). */
  const load = useCallback((range: DateRangeId, notify = false) => {
    const current = ++requestId.current;
    return getDashboardData(range).then(async (result) => {
      if (current !== requestId.current) return;
      setRefreshing(false);
      if (!result.ok) {
        setError(result.error);
        if (notify) toast.error(result.error.message);
        return;
      }
      setError(null);
      setData(result.data);
      if (notify) toast.success("Dashboard refreshed");
      const status = await getDashboardSystemStatus(result.data.pendingAiJobs, result.data.generatedAt);
      if (current === requestId.current) setSystem(status);
    });
  }, []);

  useEffect(() => {
    void load(DEFAULT_RANGE);
    const current = requestId;
    return () => {
      current.current += 1;
    };
  }, [load]);

  const changeRange = (range: DateRangeId) => {
    setRangeId(range);
    setRefreshing(true);
    void load(range);
  };

  const refresh = () => {
    setRefreshing(true);
    void load(rangeId, true);
  };

  const generateReport = () => {
    if (!data) return;
    const report = buildDashboardReport(data);
    downloadFile(report.filename, toCsv(report.rows), "text/csv");
    toast.success("Report downloaded", { description: report.filename });
  };

  const resetDemoData = async () => {
    resetMockData();
    setRefreshing(true);
    await load(rangeId);
    toast.success("Demo data reset");
  };

  return (
    <>
      <DashboardHeader
        firstName={firstName}
        data={data}
        rangeId={rangeId}
        onRangeChange={changeRange}
        refreshing={refreshing}
        onRefresh={refresh}
        onGenerateReport={generateReport}
        onResetDemoData={() => setConfirmReset(true)}
      />

      {error && !data ? (
        <Alert
          tone="danger"
          title="The dashboard couldn't be loaded"
          action={
            <Button variant="outline" size="sm" onClick={refresh}>
              <RotateCcw className="size-4" aria-hidden="true" />
              Try again
            </Button>
          }
        >
          {error.message}
        </Alert>
      ) : (
        <div className="flex flex-col gap-6">
          <KpiGrid kpis={data?.kpis} loading={!data} />

          {!data ? (
            <DashboardSkeleton />
          ) : (
            // Refetch keeps the frame: previous render stays, dimmed.
            <div className={refreshing ? "pointer-events-none opacity-60 transition-opacity" : "transition-opacity"} aria-busy={refreshing || undefined}>
              <div className="flex flex-col gap-6">
                <div className="grid gap-6 xl:grid-cols-3">
                  <RevenueTrendCard data={data} />
                  <LeadFunnelCard data={data} />
                </div>
                <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                  <LeadSourcesCard data={data} />
                  <ClientAcquisitionCard data={data} />
                  <ProposalAcceptanceCard data={data} />
                </div>
                <div className="grid gap-6 xl:grid-cols-3">
                  <RecentLeadsCard data={data} />
                  <FollowUpsCard data={data} />
                </div>
                <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                  <MeetingsCard data={data} />
                  <RepliesCard data={data} />
                  <PendingInvoicesCard data={data} />
                </div>
                <div className="grid gap-6 xl:grid-cols-3">
                  <ProjectStatusCard data={data} />
                  <ActiveProjectsCard data={data} />
                  <AiActivityCard data={data} />
                </div>
                <AutomationHistoryCard data={data} />
                <SystemStatusCard status={system} />
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={confirmReset}
        onOpenChange={setConfirmReset}
        title="Reset demo data?"
        description="All mock leads, clients, projects and invoices in this browser are replaced with a fresh copy of the demo dataset. Your sign-in is kept."
        confirmLabel="Reset data"
        onConfirm={resetDemoData}
      />
    </>
  );
}
