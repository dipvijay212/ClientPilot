import { appConfig } from "@/config";
import { sleep } from "@/lib/utils";
import type { AiWorkerStatus } from "@/types";
import { httpClient } from "./api/http-client";

/**
 * Checks whether the (future) AI worker is reachable. In mock mode it reports
 * a simulated connection so the UI can be built without a backend.
 */
export async function checkAiWorkerStatus(): Promise<AiWorkerStatus> {
  const started = performance.now();

  if (appConfig.api.useMock) {
    await sleep(appConfig.api.mockLatencyMs);
    return {
      connection: "simulated",
      mock: true,
      latencyMs: Math.round(performance.now() - started),
      lastCheckedAt: new Date().toISOString(),
      message: "Simulated. No local AI worker is connected in demo mode.",
    };
  }

  const result = await httpClient.get<{ status: string }>("/health/ai-worker", { timeoutMs: 5000 });
  const latencyMs = Math.round(performance.now() - started);
  return result.ok
    ? { connection: "connected", mock: false, latencyMs, lastCheckedAt: new Date().toISOString(), message: "AI worker online" }
    : { connection: "disconnected", mock: false, latencyMs, lastCheckedAt: new Date().toISOString(), message: result.error.message };
}
