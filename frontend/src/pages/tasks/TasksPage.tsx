import { useMemo, useState } from "react";
import { CheckCircle2, Circle, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useCreateTask, useDeleteTask, useTasksQuery, useUpdateTaskStatus } from "@/hooks/use-tasks";
import type { TaskFilter, TaskItem } from "@/types/task";

type TaskFormState = {
  title: string;
  description: string;
};

const emptyForm: TaskFormState = { title: "", description: "" };

const filters: TaskFilter[] = ["all", "pending", "completed"];

export function TasksPage() {
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTask, setDeleteTask] = useState<TaskItem | null>(null);
  const [form, setForm] = useState<TaskFormState>(emptyForm);

  const tasksQuery = useTasksQuery(filter);
  const createMutation = useCreateTask(filter);
  const updateStatusMutation = useUpdateTaskStatus(filter);
  const deleteMutation = useDeleteTask(filter);

  const tasks = useMemo(() => tasksQuery.data ?? [], [tasksQuery.data]);

  const handleCreate = async () => {
    if (!form.title.trim()) {
      toast.error("Task title is required.");
      return;
    }
    try {
      await createMutation.mutateAsync({ title: form.title.trim(), description: form.description.trim() || undefined });
      toast.success("Task created.");
      setCreateOpen(false);
      setForm(emptyForm);
    } catch {
      toast.error("Failed to create task.");
    }
  };

  const handleToggle = async (task: TaskItem) => {
    try {
      await updateStatusMutation.mutateAsync({ id: task.id, isCompleted: !task.isCompleted });
      toast.success(task.isCompleted ? "Marked as pending." : "Marked as completed.");
    } catch {
      toast.error("Failed to update task.");
    }
  };

  const handleDelete = async () => {
    if (!deleteTask) {
      return;
    }
    try {
      await deleteMutation.mutateAsync(deleteTask.id);
      toast.success("Task deleted.");
      setDeleteTask(null);
    } catch {
      toast.error("Failed to delete task.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100">Tasks</h1>
          <p className="text-sm text-slate-400">Track and complete focused study actions.</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Task
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {filters.map((value) => (
          <Button key={value} size="sm" variant={filter === value ? "default" : "outline"} onClick={() => setFilter(value)}>
            {value.charAt(0).toUpperCase() + value.slice(1)}
          </Button>
        ))}
      </div>

      {tasksQuery.isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Card key={idx}>
              <CardContent className="flex items-center justify-between pt-6">
                <div className="w-full space-y-2">
                  <Skeleton className="h-4 w-2/5" />
                  <Skeleton className="h-4 w-4/5" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No tasks found</CardTitle>
            <CardDescription>Create a task or switch filters to view other items.</CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <Card key={task.id}>
              <CardContent className="flex flex-col gap-3 pt-6 sm:flex-row sm:items-start sm:justify-between">
                <button className="flex items-start gap-3 text-left" onClick={() => handleToggle(task)}>
                  {task.isCompleted ? <CheckCircle2 className="mt-0.5 h-5 w-5 text-cyan-300" /> : <Circle className="mt-0.5 h-5 w-5 text-slate-500" />}
                  <div>
                    <p className={`font-medium ${task.isCompleted ? "text-slate-400 line-through" : "text-slate-100"}`}>{task.title}</p>
                    {task.description ? <p className="text-sm text-slate-400">{task.description}</p> : null}
                  </div>
                </button>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleToggle(task)}>
                    {task.isCompleted ? "Mark pending" : "Mark complete"}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setDeleteTask(task)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create task" description="Add a study action item.">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="task-title">Title</Label>
            <Input id="task-title" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="task-description">Description</Label>
            <Textarea
              id="task-description"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Optional details"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={createMutation.isPending}>
              {createMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create"}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={!!deleteTask} onClose={() => setDeleteTask(null)} title="Delete task?" description="This action cannot be undone.">
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setDeleteTask(null)}>
            Cancel
          </Button>
          <Button onClick={handleDelete} disabled={deleteMutation.isPending}>
            {deleteMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
