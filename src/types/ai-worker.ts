import type { ISODateString } from "./common";

/** `simulated`: mock mode, no real worker exists (never shown as "connected"). */
export type AiWorkerConnection = "connecting" | "connected" | "disconnected" | "simulated";

export interface AiWorkerStatus {
  connection: AiWorkerConnection;
  /** True when the status comes from the mock layer rather than a real worker. */
  mock: boolean;
  lastCheckedAt?: ISODateString;
  latencyMs?: number;
  message: string;
}
