import type { ISODateString } from "./common";

/**
 * `simulated` and `not_configured` exist so the UI never presents a mock or
 * missing integration as if it were live.
 */
export type ServiceState = "online" | "offline" | "degraded" | "simulated" | "not_configured" | "checking";

export interface ServiceStatus {
  id: "database" | "gmail" | "cloudinary" | "ai_worker";
  name: string;
  state: ServiceState;
  detail: string;
  checkedAt?: ISODateString;
}
