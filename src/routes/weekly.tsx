import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { format, startOfWeek, addDays, addWeeks } from "date-fns";

import { Button } from "@/components/ui/button";
import { TaskList } from "@/components/tasks/TaskList";
import { TaskModal } from "@/components/tasks/TaskModal";
import { useFilteredTasks } from "@/hooks/useFilteredTasks";
import { EmptyState } from "@/components/common/EmptyState";
import type { Task } from "@/types/task";
import { useTasksQuery } from "@/hooks/useTasks";

export const Route = createFileRoute("/weekly")({
  head: () => ({
    meta: [
      { title: "Weekly Tasks — Saikumar" },
      { name: "description", content: "Plan tasks by week. Each weekly task can be linked to a monthly goal." },
      { property: "og:title", content: "Weekly Tasks — Saikumar" },
      { property: "og:description", content: "Plan tasks by week. Each weekly task can be linked to a monthly goal." },
    ],
  }),
  component: WeeklyPage,
});

function WeeklyPage() {
  // const tasks = useFilteredTasks({ category: "WEEKLY", applyMonth: false });
  const { data: allTasks = [] } = useTasksQuery();
  const tasks = useFilteredTasks(allTasks, {
    category: "WEEKLY",
    applyMonth: false,
  });
  const [open, setOpen] = useState(false);

  const grouped = useMemo(() => {
    const by: Record<string, Task[]> = {};
    tasks.forEach((t) => {
      const key =
        t.weekStart ?? format(startOfWeek(new Date(t.createdAt), { weekStartsOn: 1 }), "yyyy-MM-dd");
      (by[key] ??= []).push(t);
    });
    return Object.entries(by)
      .map(([weekStart, list]) => ({ weekStart, list }))
      .sort((a, b) => a.weekStart.localeCompare(b.weekStart));
  }, [tasks]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 sm:flex sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-bold tracking-tight">Weekly tasks</h1>
          <p className="text-sm text-muted-foreground">Tasks grouped by week, optionally linked to monthly goals.</p>
        </div>
        <Button onClick={() => setOpen(true)} className="shrink-0">
          <Plus className="mr-1.5 h-4 w-4" /> New weekly task
        </Button>
      </div>

      {grouped.length === 0 && (
        <EmptyState title="No weekly tasks yet" description="Plan your first week to get started." />
      )}

      {grouped.map(({ weekStart, list }) => {
        const start = new Date(weekStart);
        const end = addDays(addWeeks(start, 1), -1);
        const pending = list.filter((t) => t.status === "PENDING");
        const completed = list.filter((t) => t.status === "COMPLETED");
        return (
          <section key={weekStart} className="space-y-3">
            <h2 className="text-lg font-semibold">
              Week of {format(start, "MMM d")} – {format(end, "MMM d")}
            </h2>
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

      <TaskModal open={open} onOpenChange={setOpen} defaultCategory="WEEKLY" />
    </div>
  );
}
