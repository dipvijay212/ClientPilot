import type { Project } from "@/types";
import { generated } from "./generated";

export const mockProjects: Project[] = [
  { id: "prj_001", name: "Brightleaf storefront rebuild", clientId: "cli_001", status: "in_progress", budget: { amount: 8000, currency: "USD" }, progress: 65, startDate: "2026-10-01T00:00:00.000Z", dueDate: "2026-12-22T00:00:00.000Z", techStack: ["Next.js", "Shopify", "Tailwind CSS"], createdAt: "2026-09-25T10:00:00.000Z", updatedAt: "2026-12-06T10:00:00.000Z" },
  { id: "prj_002", name: "Northwind appointment booking", clientId: "cli_002", status: "review", budget: { amount: 5200, currency: "USD" }, progress: 90, startDate: "2026-09-15T00:00:00.000Z", dueDate: "2026-12-12T00:00:00.000Z", techStack: ["Next.js", "TypeScript"], createdAt: "2026-09-10T10:00:00.000Z", updatedAt: "2026-12-05T10:00:00.000Z" },
  { id: "prj_003", name: "Atlas landing page", clientId: "cli_003", status: "completed", budget: { amount: 1800, currency: "USD" }, progress: 100, startDate: "2026-04-01T00:00:00.000Z", dueDate: "2026-05-01T00:00:00.000Z", techStack: ["Astro", "Tailwind CSS"], createdAt: "2026-03-25T10:00:00.000Z", updatedAt: "2026-05-02T10:00:00.000Z" },
  ...generated.projects,
];
