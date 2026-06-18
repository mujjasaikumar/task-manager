import type { Task } from "@/types/task";
import { useTaskStore } from "@/store/taskStore";

const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms));

export const taskService = {
  async getTasks(): Promise<Task[]> {
    await delay(150);
    return useTaskStore.getState().tasks;
  },
  async getTaskById(id: string): Promise<Task | undefined> {
    await delay();
    return useTaskStore.getState().tasks.find((t) => t.id === id);
  },
  async createTask(data: Omit<Task, "id" | "createdAt" | "status"> & { status?: Task["status"] }): Promise<Task> {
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
  async updateTask(id: string, patch: Partial<Task>): Promise<void> {
    await delay();
    useTaskStore.getState().updateTask(id, patch);
  },
  async deleteTask(id: string): Promise<void> {
    await delay();
    useTaskStore.getState().deleteTask(id);
  },
  async toggleCompletion(id: string): Promise<void> {
    await delay(100);
    useTaskStore.getState().toggleTaskCompletion(id);
  },
};
