import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createTask, deleteTask, getTasks, updateTaskStatus } from "@/services/api/task-service";
import { queryKeys } from "@/lib/query-keys";
import type { CreateTaskPayload, TaskFilter, TaskItem } from "@/types/task";

export function useTasksQuery(filter: TaskFilter) {
  return useQuery({
    queryKey: [...queryKeys.tasks, filter],
    queryFn: () => getTasks(filter),
  });
}

export function useCreateTask(filter: TaskFilter) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTaskPayload) => createTask(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks });
      queryClient.invalidateQueries({ queryKey: [...queryKeys.tasks, filter] });
    },
  });
}

export function useUpdateTaskStatus(filter: TaskFilter) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isCompleted }: { id: string; isCompleted: boolean }) => updateTaskStatus(id, { isCompleted }),
    onMutate: async ({ id, isCompleted }) => {
      await queryClient.cancelQueries({ queryKey: [...queryKeys.tasks, filter] });
      const key = [...queryKeys.tasks, filter] as const;
      const previous = queryClient.getQueryData<TaskItem[]>(key);
      queryClient.setQueryData<TaskItem[]>(key, (old = []) =>
        old.map((task) =>
          task.id === id ? { ...task, isCompleted, completedAtUtc: isCompleted ? new Date().toISOString() : null, updatedAtUtc: new Date().toISOString() } : task
        )
      );
      return { key, previous };
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(context.key, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks });
    },
  });
}

export function useDeleteTask(filter: TaskFilter) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteTask(id),
    onMutate: async (id) => {
      const key = [...queryKeys.tasks, filter] as const;
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<TaskItem[]>(key);
      queryClient.setQueryData<TaskItem[]>(key, (old = []) => old.filter((task) => task.id !== id));
      return { key, previous };
    },
    onError: (_error, _id, context) => {
      if (context?.previous) {
        queryClient.setQueryData(context.key, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks });
    },
  });
}
