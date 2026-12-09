import { appConfig } from "@/config";
import type { ServiceStatus } from "@/types";
import { checkAiWorkerStatus } from "./ai-worker.service";
import { httpClient } from "./api/http-client";

/**
 * Integration status for the dashboard. In mock mode nothing is reported as
 * online: the database is "simulated" (browser storage) and integrations
 * that don't exist yet are "not_configured".
 */
export async function getSystemStatus(): Promise<ServiceStatus[]> {
  const checkedAt = new Date().toISOString();
  const worker = await checkAiWorkerStatus();
  const aiWorker: ServiceStatus = {
    id: "ai_worker",
    name: "Local AI worker",
    state: worker.connection === "connected" ? "online" : worker.connection === "disconnected" ? "offline" : worker.connection === "simulated" ? "simulated" : "checking",
    detail: worker.message,
    checkedAt,
  };

  if (appConfig.api.useMock) {
    return [
      { id: "database", name: "Cloud database", state: "simulated", detail: "Demo mode: data is stored in this browser (localStorage). No cloud database is connected.", checkedAt },
      { id: "gmail", name: "Gmail", state: "not_configured", detail: "Not connected. Gmail is connected through the backend, which doesn't exist yet.", checkedAt },
      { id: "cloudinary", name: "Cloudinary", state: "not_configured", detail: "Not connected. Media uploads will use Cloudinary through the backend.", checkedAt },
      aiWorker,
    ];
  }

  const probe = async (id: ServiceStatus["id"], name: string, path: string): Promise<ServiceStatus> => {
    const result = await httpClient.get<{ status: "online" | "degraded" | "offline" | "not_configured"; detail?: string }>(path, { timeoutMs: 5000 });
    if (!result.ok) return { id, name, state: "offline", detail: result.error.message, checkedAt };
    return { id, name, state: result.data.status, detail: result.data.detail ?? "", checkedAt };
  };

  return Promise.all([
    probe("database", "Cloud database", "/health/database"),
    probe("gmail", "Gmail", "/health/gmail"),
    probe("cloudinary", "Cloudinary", "/health/cloudinary"),
    Promise.resolve(aiWorker),
  ]);
}
