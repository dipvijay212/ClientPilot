import { mockProjects } from "@/mocks";
import { createRepository } from "@/services";
import type { Project } from "@/types";

export const projectsService = createRepository<Project>({ resource: "projects", idPrefix: "prj", seed: mockProjects });
