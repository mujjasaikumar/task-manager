import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { FilterState, Task } from "@/types/task";

interface TaskStore {
  tasks: Task[];
  selectedYear: number;
  selectedMonth: number | null;
  searchQuery: string;
  filters: FilterState;
  sidebarCollapsed: boolean;
  bootstrapped: boolean;

  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTaskCompletion: (id: string) => void;
  toggleHabitForDate: (id: string, dateISO: string) => void;

  setYear: (y: number) => void;
  setMonth: (m: number | null) => void;
  setSearchQuery: (q: string) => void;
  setFilters: (f: Partial<FilterState>) => void;
  resetFilters: () => void;
  setSidebarCollapsed: (v: boolean) => void;
  setBootstrapped: (v: boolean) => void;
}

const defaultFilters: FilterState = {
  status: "ALL",
  priority: "ALL",
  category: "ALL",
  dateRange: {},
};

export const useTaskStore = create<TaskStore>()(
  persist(
    (set) => ({
      tasks: [],
      selectedYear: new Date().getFullYear(),
      selectedMonth: null,
      searchQuery: "",
      filters: defaultFilters,
      sidebarCollapsed: false,
      bootstrapped: false,

      setTasks: (tasks) => set({ tasks }),
      addTask: (task) => set((s) => ({ tasks: [task, ...s.tasks] })),
      updateTask: (id, patch) =>
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        })),
      deleteTask: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),
      toggleTaskCompletion: (id) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  status: t.status === "COMPLETED" ? "PENDING" : "COMPLETED",
                  completedAt: t.status === "COMPLETED" ? undefined : new Date().toISOString(),
                }
              : t,
          ),
        })),
      toggleHabitForDate: (id, dateISO) =>
        set((s) => ({
          tasks: s.tasks.map((t) => {
            if (t.id !== id) return t;
            const set = new Set(t.completions ?? []);
            if (set.has(dateISO)) set.delete(dateISO);
            else set.add(dateISO);
            const completions = Array.from(set).sort();
            const today = new Date().toISOString().slice(0, 10);
            return {
              ...t,
              completions,
              status: completions.includes(today) ? "COMPLETED" : "PENDING",
            };
          }),
        })),

      setYear: (y) => set({ selectedYear: y }),
      setMonth: (m) => set({ selectedMonth: m }),
      setSearchQuery: (q) => set({ searchQuery: q }),
      setFilters: (f) => set((s) => ({ filters: { ...s.filters, ...f } })),
      resetFilters: () => set({ filters: defaultFilters }),
      setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),
      setBootstrapped: (v) => set({ bootstrapped: v }),
    }),
    {
      name: "task-manager-store",
      // Persist only UI state — task data is always fetched from the API.
      partialize: (s) => ({
        selectedYear: s.selectedYear,
        selectedMonth: s.selectedMonth,
        sidebarCollapsed: s.sidebarCollapsed,
      }),
    },
  ),
);
