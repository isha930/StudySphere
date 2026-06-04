import { apiClient } from "@/services/api/client";
import type { ApiResponse } from "@/types/api";
import type { CreateTaskPayload, TaskFilter, TaskItem, UpdateTaskStatusPayload } from "@/types/task";

export async function getTasks(filter: TaskFilter): Promise<TaskItem[]> {
  const isCompleted = filter === "all" ? undefined : filter === "completed";
  const { data } = await apiClient.get<ApiResponse<TaskItem[]>>("/tasks", { params: { isCompleted } });
  return data.data;
}

export async function createTask(payload: CreateTaskPayload): Promise<TaskItem> {
  const { data } = await apiClient.post<ApiResponse<TaskItem>>("/tasks", payload);
  return data.data;
}

export async function updateTaskStatus(taskId: string, payload: UpdateTaskStatusPayload): Promise<TaskItem> {
  const { data } = await apiClient.patch<ApiResponse<TaskItem>>(`/tasks/${taskId}/status`, payload);
  return data.data;
}

export async function deleteTask(taskId: string): Promise<void> {
  await apiClient.delete(`/tasks/${taskId}`);
}
