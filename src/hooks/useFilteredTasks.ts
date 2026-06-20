// import { useMemo } from "react";
// import { useTaskStore } from "@/store/taskStore";
// import type { Task, TaskCategory } from "@/types/task";

// function withinRange(task: Task, from?: string, to?: string) {
//   if (!from && !to) return true;
//   const dateStr = task.dueDate ?? task.createdAt;
//   const d = new Date(dateStr).getTime();
//   if (from && d < new Date(from).getTime()) return false;
//   if (to) {
//     const toEnd = new Date(to);
//     toEnd.setHours(23, 59, 59, 999);
//     if (d > toEnd.getTime()) return false;
//   }
//   return true;
// }

// export function useFilteredTasks(opts?: {
//   category?: TaskCategory;
//   /** Apply selected year filter from the store (defaults to true). */
//   applyYear?: boolean;
//   /** Apply selected month filter from the store (defaults to true). */
//   applyMonth?: boolean;
// }) {
//   const { category, applyYear = true, applyMonth = true } = opts ?? {};
//   const tasks = useTaskStore((s) => s.tasks);
//   const search = useTaskStore((s) => s.searchQuery);
//   const year = useTaskStore((s) => s.selectedYear);
//   const month = useTaskStore((s) => s.selectedMonth);
//   const filters = useTaskStore((s) => s.filters);

//   return useMemo(() => {
//     const q = search.trim().toLowerCase();
//     return tasks.filter((t) => {
//       if (category && t.category !== category) return false;
//       if (applyYear && t.year !== year) return false;
//       if (applyMonth && month !== null && t.month && t.month !== month) return false;
//       if (filters.status !== "ALL" && t.status !== filters.status) return false;
//       if (filters.priority !== "ALL" && t.priority !== filters.priority) return false;
//       if (filters.category !== "ALL" && t.category !== filters.category) return false;
//       if (!withinRange(t, filters.dateRange.from, filters.dateRange.to)) return false;
//       if (q) {
//         const hay = `${t.title} ${t.description ?? ""}`.toLowerCase();
//         if (!hay.includes(q)) return false;
//       }
//       return true;
//     });
//   }, [tasks, search, year, month, filters, category, applyYear, applyMonth]);
// }


import { useMemo } from "react";
import { useTaskStore } from "@/store/taskStore";
import type { Task, TaskCategory } from "@/types/task";

function withinRange(task: Task, from?: string, to?: string) {
  if (!from && !to) return true;

  const dateStr = task.dueDate ?? task.createdAt;
  const d = new Date(dateStr).getTime();

  if (from && d < new Date(from).getTime()) return false;

  if (to) {
    const toEnd = new Date(to);
    toEnd.setHours(23, 59, 59, 999);

    if (d > toEnd.getTime()) return false;
  }

  return true;
}

export function useFilteredTasks(
  tasks: Task[],
  opts?: {
    category?: TaskCategory;
    applyYear?: boolean;
    applyMonth?: boolean;
  }
) {
  const { category, applyYear = true, applyMonth = true } = opts ?? {};

  const search = useTaskStore((s) => s.searchQuery);
  const year = useTaskStore((s) => s.selectedYear);
  const month = useTaskStore((s) => s.selectedMonth);
  const filters = useTaskStore((s) => s.filters);

  return useMemo(() => {
    const q = search.trim().toLowerCase();
    // console.log("Selected Month:", month);
    // console.log("Tasks:", tasks);
    return tasks.filter((t) => {
      if (category && t.category !== category) return false;
      if (applyYear && t.year !== year) return false;
      if (applyMonth && month !== null && t.month && t.month !== month) return false;
      // if (applyMonth && month !== null) {
      //   if (t.month !== month) {
      //     return false;
      //   }
      // }
      if (filters.status !== "ALL" && t.status !== filters.status) return false;
      if (filters.priority !== "ALL" && t.priority !== filters.priority) return false;
      if (filters.category !== "ALL" && t.category !== filters.category) return false;
      if (!withinRange(t, filters.dateRange.from, filters.dateRange.to)) return false;

      if (q) {
        const hay = `${t.title} ${t.description ?? ""}`.toLowerCase();

        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [tasks, search, year, month, filters, category, applyYear, applyMonth]);
}