"use client";

import { useEffect } from "react";
import { Tooltip } from "@/components/ui/tooltip";
import { appConfig } from "@/config";
import { cn, formatRelative } from "@/lib/utils";
import { useAiWorkerStore } from "@/store/ai-worker.store";

const LABELS = { connected: "AI online", connecting: "Connecting", disconnected: "AI offline", simulated: "AI simulated" } as const;

/** Connection status of the AI worker. Polls while mounted; click to re-check. */
export function AiWorkerIndicator() {
  const status = useAiWorkerStore((state) => state.status);
  const check = useAiWorkerStore((state) => state.check);

  useEffect(() => {
    void check();
    const interval = window.setInterval(() => void check(), appConfig.api.aiWorkerPollMs);
    return () => window.clearInterval(interval);
  }, [check]);

  const { connection } = status;
  const details = [
    status.message,
    status.latencyMs !== undefined ? `${status.latencyMs} ms` : null,
    status.lastCheckedAt ? `checked ${formatRelative(status.lastCheckedAt)}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
    <span className="sr-only" role="status">
      AI worker status: {LABELS[connection]}
    </span>
    <Tooltip content={details} side="bottom">
      <button
        type="button"
        onClick={() => void check()}
        className={cn(
          "inline-flex h-8 items-center gap-2 rounded-full border px-2.5 text-xs font-medium transition-colors",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
          connection === "connected" && "border-success/25 bg-success/10 text-success",
          connection === "connecting" && "border-warning/25 bg-warning/10 text-warning",
          connection === "disconnected" && "border-danger/25 bg-danger/10 text-danger",
          connection === "simulated" && "border-border bg-muted text-muted-foreground",
        )}
      >
        <span className="relative inline-flex size-2">
          {(connection === "connected" || connection === "connecting") && (
            <span className={cn("absolute inset-0 animate-ping rounded-full opacity-60", connection === "connected" ? "bg-success" : "bg-warning")} aria-hidden="true" />
          )}
          <span
            className={cn(
              "relative inline-flex size-2 rounded-full",
              connection === "connected" && "bg-success",
              connection === "connecting" && "bg-warning",
              connection === "disconnected" && "bg-danger",
              connection === "simulated" && "bg-muted-foreground",
            )}
            aria-hidden="true"
          />
        </span>
        <span className="hidden sm:inline" aria-hidden="true">
          {LABELS[connection]}
        </span>
        <span className="sr-only">AI worker {LABELS[connection]}. Check connection again</span>
      </button>
    </Tooltip>
    </>
  );
}
