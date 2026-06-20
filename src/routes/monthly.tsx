import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TaskList } from "@/components/tasks/TaskList";
import { TaskModal } from "@/components/tasks/TaskModal";
import { useFilteredTasks } from "@/hooks/useFilteredTasks";
import { MONTHS } from "@/types/task";
import type { Task } from "@/types/task";
import { EmptyState } from "@/components/common/EmptyState";
import { useTasksQuery } from "@/hooks/useTasks";


export const Route = createFileRoute("/monthly")({
  head: () => ({
    meta: [
      { title: "Monthly Tasks — Saikumar" },
      { name: "description", content: "Plan and review monthly goals, grouped by month." },
      { property: "og:title", content: "Monthly Tasks — Saikumar" },
      { property: "og:description", content: "Plan and review monthly goals, grouped by month." },
    ],
  }),
  component: MonthlyPage,
});

function MonthlyPage() {
  // const tasks = useFilteredTasks({ category: "MONTHLY" });
  const { data: allTasks = [] } = useTasksQuery();
  const tasks = useFilteredTasks(allTasks, {
    category: "MONTHLY",
  });
  const [open, setOpen] = useState(false);

  const grouped = useMemo(() => {
    const by: Record<number, Task[]> = {};
    tasks.forEach((t) => {
      const m = t.month ?? 0;
      (by[m] ??= []).push(t);
    });
    return Object.entries(by)
      .map(([m, list]) => ({ month: Number(m), list }))
      .sort((a, b) => a.month - b.month);
  }, [tasks]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 sm:flex sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-bold tracking-tight">Monthly tasks</h1>
          <p className="text-sm text-muted-foreground">Goals grouped by month.</p>
        </div>
        <Button onClick={() => setOpen(true)} className="shrink-0">
          <Plus className="mr-1.5 h-4 w-4" /> New monthly task
        </Button>
      </div>

      {grouped.length === 0 && (
        <EmptyState title="No monthly tasks" description="Add a task to plan this month." />
      )}

      {grouped.map(({ month, list }) => {
        const pending = list.filter((t) => t.status === "PENDING");
        const completed = list.filter((t) => t.status === "COMPLETED");
        return (
          <section key={month} className="space-y-3">
            <h2 className="text-lg font-semibold">{month ? MONTHS[month - 1] : "Unscheduled"}</h2>

            {pending.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Pending · {pending.length}
                </h3>
                <TaskList tasks={pending} />
              </div>
            )}

            {completed.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Completed · {completed.length}
                </h3>
                <TaskList tasks={completed} />
              </div>
            )}
          </section>
        );
      })}

      <TaskModal open={open} onOpenChange={setOpen} defaultCategory="MONTHLY" />
    </div>
  );
}
