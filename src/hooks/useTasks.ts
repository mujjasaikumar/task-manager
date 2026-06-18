import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Task } from "@/types/task";
import { taskService } from "@/services/taskService";
import { useTaskStore } from "@/store/taskStore";

const KEY = ["tasks"] as const;

export function useTasksQuery() {
  // Subscribe to the store so the query data tracks Zustand updates.
  const tasks = useTaskStore((s) => s.tasks);
  return useQuery({
    queryKey: [...KEY, tasks.length, tasks],
    queryFn: () => taskService.getTasks(),
    initialData: tasks,
    staleTime: Infinity,
  });
}

export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Parameters<typeof taskService.createTask>[0]) => taskService.createTask(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEY });
      toast.success("Task created");
    },
    onError: () => toast.error("Failed to create task"),
  });
}

export function useUpdateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<Task> }) => taskService.updateTask(id, patch),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEY });
      toast.success("Task updated");
    },
    onError: () => toast.error("Failed to update task"),
  });
}

export function useDeleteTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => taskService.deleteTask(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEY });
      toast.success("Task deleted");
    },
    onError: () => toast.error("Failed to delete task"),
  });
}

export function useToggleComplete() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => taskService.toggleCompletion(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
