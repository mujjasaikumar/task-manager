import type { Task } from "@/types/task";
import { useTaskStore } from "@/store/taskStore";

const API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "");

const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms));

async function http<T>(path: string, init?: RequestInit): Promise<T> {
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

// ---------- API-backed implementation ----------
const apiService = {
  async getTasks(): Promise<Task[]> {
    const tasks = await http<Task[]>("/tasks");
    // keep Zustand in sync so selectors / counts still work
    useTaskStore.getState().setTasks(tasks);
    return tasks;
  },
  async getTaskById(id: string) {
    return http<Task>(`/tasks/${id}`);
  },
  async createTask(data: Omit<Task, "id" | "createdAt" | "status"> & { status?: Task["status"] }) {
    const task = await http<Task>("/tasks", { method: "POST", body: JSON.stringify(data) });
    useTaskStore.getState().addTask(task);
    return task;
  },
  async updateTask(id: string, patch: Partial<Task>) {
    const task = await http<Task>(`/tasks/${id}`, { method: "PATCH", body: JSON.stringify(patch) });
    useTaskStore.getState().updateTask(id, task);
  },
  async deleteTask(id: string) {
    await http<void>(`/tasks/${id}`, { method: "DELETE" });
    useTaskStore.getState().deleteTask(id);
  },
  async toggleCompletion(id: string) {
    const task = await http<Task>(`/tasks/${id}/toggle`, { method: "POST" });
    useTaskStore.getState().updateTask(id, task);
  },
  async toggleHabitForDate(id: string, dateISO: string) {
    const task = await http<Task>(`/tasks/${id}/habit-toggle`, {
      method: "POST",
      body: JSON.stringify({ date: dateISO }),
    });
    useTaskStore.getState().updateTask(id, task);
  },
};

// ---------- Local mock fallback ----------
const mockService = {
  async getTasks(): Promise<Task[]> {
    await delay(150);
    return useTaskStore.getState().tasks;
  },
  async getTaskById(id: string) {
    await delay();
    return useTaskStore.getState().tasks.find((t) => t.id === id);
  },
  async createTask(data: Omit<Task, "id" | "createdAt" | "status"> & { status?: Task["status"] }) {
    await delay();
    const task: Task = {
      ...data,
      id: `t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      status: data.status ?? "PENDING",
      createdAt: new Date().toISOString(),
    };
    useTaskStore.getState().addTask(task);
    return task;
  },
  async updateTask(id: string, patch: Partial<Task>) {
    await delay();
    useTaskStore.getState().updateTask(id, patch);
  },
  async deleteTask(id: string) {
    await delay();
    useTaskStore.getState().deleteTask(id);
  },
  async toggleCompletion(id: string) {
    await delay(100);
    useTaskStore.getState().toggleTaskCompletion(id);
  },
  async toggleHabitForDate(id: string, dateISO: string) {
    await delay(100);
    useTaskStore.getState().toggleHabitForDate(id, dateISO);
  },
};

export const taskService = API_URL ? apiService : mockService;
export const isUsingApi = Boolean(API_URL);
