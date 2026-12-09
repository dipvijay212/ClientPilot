import type { AiJob } from "@/types";
import { generated } from "./generated";

/** SIMULATED: no AI worker is running. These records exist to design the UI. */
export const mockAiJobs: AiJob[] = [...generated.aiJobs];
