import type { Task } from "@/types/task";
import { useTaskStore } from "@/store/taskStore";

const API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "");

if (!API_URL && typeof window !== "undefined") {
  // eslint-disable-next-line no-console
  console.error(
    "[taskService] VITE_API_URL is not set. Create a .env at the project root with VITE_API_URL=http://localhost:8000 and restart the dev server.",
  );
}

async function http<T>(path: string, init?: RequestInit): Promise<T> {
  if (!API_URL) {
    throw new Error("VITE_API_URL is not configured. Set it in your .env file.");
  }
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`API ${res.status}: ${body || res.statusText}`);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

function normalize(t: Task): Task {
  // Backend returns ISO date strings (YYYY-MM-DD) for date fields and ISO datetimes for timestamps.
  return {
    ...t,
    completions: t.completions ?? [],
  };
}

export const taskService = {
  async getTasks(): Promise<Task[]> {
    const tasks = (await http<Task[]>("/tasks")).map(normalize);
    useTaskStore.getState().setTasks(tasks);
    return tasks;
  },
  async getTaskById(id: string) {
    return normalize(await http<Task>(`/tasks/${id}`));
  },
  async createTask(
    data: Omit<Task, "id" | "createdAt" | "status"> & { status?: Task["status"] },
  ): Promise<Task> {
    console.log("CREATE TASK PAYLOAD");
    console.log(data);
    const task = normalize(await http<Task>("/tasks", { method: "POST", body: JSON.stringify(data) }));
    useTaskStore.getState().addTask(task);
    return task;
  },
  async updateTask(id: string, patch: Partial<Task>): Promise<void> {
    const task = normalize(
      await http<Task>(`/tasks/${id}`, { method: "PATCH", body: JSON.stringify(patch) }),
    );
    useTaskStore.getState().updateTask(id, task);
  },
  async deleteTask(id: string): Promise<void> {
    await http<void>(`/tasks/${id}`, { method: "DELETE" });
    useTaskStore.getState().deleteTask(id);
  },
  async toggleCompletion(id: string): Promise<void> {
    const task = normalize(await http<Task>(`/tasks/${id}/toggle`, { method: "POST" }));
    useTaskStore.getState().updateTask(id, task);
  },
  async toggleHabitForDate(id: string, dateISO: string): Promise<void> {
    const task = normalize(
      await http<Task>(`/tasks/${id}/habit-toggle`, {
        method: "POST",
        body: JSON.stringify({ habit_date: dateISO }),
      }),
    );
    useTaskStore.getState().updateTask(id, task);
  },
};

export const isApiConfigured = Boolean(API_URL);
