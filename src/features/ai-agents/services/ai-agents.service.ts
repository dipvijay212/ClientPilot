import { mockAiJobs } from "@/mocks";
import { createRepository } from "@/services";
import type { AiJob } from "@/types";

export const aiJobsService = createRepository<AiJob>({ resource: "ai-jobs", idPrefix: "job", seed: mockAiJobs });
