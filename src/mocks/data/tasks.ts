import type { Task } from "@/types";

export const mockTasks: Task[] = [
  { id: "tsk_001", title: "Follow up with Hannah on proposal", status: "todo", priority: "high", dueDate: "2026-12-08T10:00:00.000Z", related: { type: "lead", id: "led_002" }, position: 0, createdAt: "2026-12-01T10:00:00.000Z", updatedAt: "2026-12-01T10:00:00.000Z" },
  { id: "tsk_002", title: "Discovery call with Peak Fitness", status: "todo", priority: "urgent", dueDate: "2026-12-10T15:00:00.000Z", related: { type: "deal", id: "del_001" }, position: 1, createdAt: "2026-12-03T16:00:00.000Z", updatedAt: "2026-12-03T16:00:00.000Z" },
  { id: "tsk_003", title: "Implement checkout flow", status: "in_progress", priority: "high", dueDate: "2026-12-15T00:00:00.000Z", related: { type: "project", id: "prj_001" }, position: 0, createdAt: "2026-11-28T10:00:00.000Z", updatedAt: "2026-12-06T10:00:00.000Z" },
  { id: "tsk_004", title: "Send overdue reminder to Atlas", status: "todo", priority: "medium", related: { type: "invoice", id: "inv_003" }, position: 2, createdAt: "2026-12-02T10:00:00.000Z", updatedAt: "2026-12-02T10:00:00.000Z" },
  { id: "tsk_005", title: "Deploy Northwind staging build", status: "done", priority: "medium", related: { type: "project", id: "prj_002" }, position: 0, createdAt: "2026-12-01T10:00:00.000Z", updatedAt: "2026-12-05T10:00:00.000Z" },
];
