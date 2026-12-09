import { mockActivities, mockTasks } from "@/mocks";
import { createRepository } from "@/services";
import type { Activity, EntityId, Task, TaskStatus } from "@/types";

const repository = createRepository<Task>({ resource: "tasks", idPrefix: "tsk", seed: mockTasks });

export const tasksService = {
  ...repository,
  /** Used by the drag-and-drop task board. */
  move: (id: EntityId, status: TaskStatus, position: number) => repository.update(id, { status, position }),
};

export const activitiesService = createRepository<Activity>({
  resource: "activities",
  idPrefix: "act",
  seed: mockActivities,
});
