import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Task } from "@/types/task";
import { taskService } from "@/services/taskService";
import { useTaskStore } from "@/store/taskStore";

const KEY = ["tasks"] as const;

/**
 * Fetches all tasks from the API and seeds the Zustand store.
 * Components can keep reading `useTaskStore((s) => s.tasks)` — this hook
 * is the single source of truth for refreshing that cache.
 */
export function useTasksQuery() {
  const setBootstrapped = useTaskStore((s) => s.setBootstrapped);
  return useQuery({
    queryKey: KEY,
    queryFn: async () => {
      const tasks = await taskService.getTasks();
      setBootstrapped(true);
      return tasks;
    },
    staleTime: 30_000,
    refetchOnWindowFocus: false,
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
    onError: (e: Error) => toast.error(e.message || "Failed to create task"),
  });
}

export function useUpdateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<Task> }) =>
      taskService.updateTask(id, patch),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEY });
      toast.success("Task updated");
    },
    onError: (e: Error) => toast.error(e.message || "Failed to update task"),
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
    onError: (e: Error) => toast.error(e.message || "Failed to delete task"),
  });
}

export function useToggleComplete() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => taskService.toggleCompletion(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
    onError: (e: Error) => toast.error(e.message || "Failed to toggle task"),
  });
}

export function useToggleHabit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dateISO }: { id: string; dateISO: string }) =>
      taskService.toggleHabitForDate(id, dateISO),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
    onError: (e: Error) => toast.error(e.message || "Failed to toggle habit"),
  });
}
