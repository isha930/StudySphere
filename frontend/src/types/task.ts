export type TaskItem = {
  id: string;
  title: string;
  description?: string | null;
  isCompleted: boolean;
  completedAtUtc?: string | null;
  createdAtUtc: string;
  updatedAtUtc: string;
};

export type CreateTaskPayload = {
  title: string;
  description?: string;
};

export type UpdateTaskStatusPayload = {
  isCompleted: boolean;
};

export type TaskFilter = "all" | "pending" | "completed";
