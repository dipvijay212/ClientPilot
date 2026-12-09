"use client";

import { CircleCheck, CircleDashed, CircleX, Cloud, Cpu, Database, FlaskConical, ImageIcon, ListTodo, Loader2, Mail, RefreshCw, TriangleAlert, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Alert } from "@/components/ui/alert";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { appConfig } from "@/config";
import { formatDate, formatRelative } from "@/lib/utils";
import type { ServiceState, ServiceStatus } from "@/types";
import type { SystemStatusData } from "../types";
import { SectionCard } from "./section-card";

const STATE: Record<ServiceState, { label: string; tone: BadgeTone; icon: LucideIcon }> = {
  online: { label: "Online", tone: "success", icon: CircleCheck },
  offline: { label: "Offline", tone: "danger", icon: CircleX },
  degraded: { label: "Degraded", tone: "warning", icon: TriangleAlert },
  simulated: { label: "Simulated", tone: "neutral", icon: FlaskConical },
  not_configured: { label: "Not configured", tone: "neutral", icon: CircleDashed },
  checking: { label: "Checking", tone: "info", icon: Loader2 },
};

const SERVICE_ICONS: Record<ServiceStatus["id"], LucideIcon> = {
  database: Database,
  gmail: Mail,
  cloudinary: ImageIcon,
  ai_worker: Cpu,
};

function Tile({ icon: Icon, name, badge, detail }: { icon: LucideIcon; name: string; badge: ReactNode; detail: ReactNode }) {
  return (
    <li className="flex flex-col gap-2 rounded-lg border border-border p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-sm font-medium">
          <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
          {name}
        </span>
        {badge}
      </div>
      <p className="text-xs text-muted-foreground">{detail}</p>
    </li>
  );
}

export function SystemStatusCard({ status }: { status: SystemStatusData | null }) {
  return (
    <SectionCard title="System status" description="Integrations and background services" href="/system-health" hrefLabel="System health">
      {appConfig.api.useMock && (
        <Alert tone="info" icon={FlaskConical} className="mb-4">
          Demo mode: no live integrations are connected. Each item below is marked as simulated or not configured. Nothing here is a
          real connection check.
        </Alert>
      )}
      {!status ? (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
          {Array.from({ length: 6 }, (_, index) => (
            <li key={index} className="rounded-lg border border-border p-4">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="mt-3 h-3 w-full" />
            </li>
          ))}
        </ul>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {status.services.map((service) => {
            const state = STATE[service.state];
            const StateIcon = state.icon;
            return (
              <Tile
                key={service.id}
                icon={SERVICE_ICONS[service.id]}
                name={service.name}
                badge={
                  <Badge tone={state.tone} size="sm">
                    <StateIcon className={service.state === "checking" ? "size-3 animate-spin" : "size-3"} aria-hidden="true" />
                    {state.label}
                  </Badge>
                }
                detail={service.detail}
              />
            );
          })}
          <Tile
            icon={ListTodo}
            name="Pending AI jobs"
            badge={
              <Badge tone="neutral" size="sm">
                <FlaskConical className="size-3" aria-hidden="true" />
                Simulated
              </Badge>
            }
            detail={
              <>
                <span className="text-lg font-semibold text-foreground">{status.pendingAiJobs}</span> queued or running in the mock job list.
              </>
            }
          />
          <Tile
            icon={appConfig.api.useMock ? RefreshCw : Cloud}
            name="Last synchronization"
            badge={<Badge tone="neutral" size="sm">{appConfig.api.useMock ? "Local data" : "Backend"}</Badge>}
            detail={
              <>
                <time dateTime={status.lastSyncedAt} className="font-medium text-foreground">
                  {formatDate(status.lastSyncedAt, "h:mm:ss a")}
                </time>{" "}
                ({formatRelative(status.lastSyncedAt)}).{" "}
                {appConfig.api.useMock ? "Loaded from mock data in this browser; nothing is synced to a server." : "Loaded from the backend API."}
              </>
            }
          />
        </ul>
      )}
    </SectionCard>
  );
}
