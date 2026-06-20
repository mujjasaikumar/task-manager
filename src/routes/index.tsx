import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { format } from "date-fns";
import { CheckCircle2, Clock, ListChecks, Plus, TrendingUp } from "lucide-react";

import { useTaskStore } from "@/store/taskStore";
import { useToggleHabit } from "@/hooks/useTasks";
import { DashboardCard } from "@/components/dashboard/DashboardCard";
import {
  CategoryPie,
  CompletionTrendLine,
  MonthlyProgressBar,
} from "@/components/dashboard/Charts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { StatusBadge } from "@/components/tasks/StatusBadge";
import { PriorityBadge } from "@/components/tasks/PriorityBadge";
import { TaskModal } from "@/components/tasks/TaskModal";
import { TaskCard } from "@/components/tasks/TaskCard";
import { EmptyState } from "@/components/common/EmptyState";
import { CATEGORY_LABEL } from "@/types/task";
import { Flame } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Saikumar Tasks" },
      { name: "description", content: "Your productivity overview: tasks, progress, and analytics at a glance." },
      { property: "og:title", content: "Saikumar Tasks" },
      { property: "og:description", content: "Your productivity overview: tasks, progress, and analytics at a glance." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const tasks = useTaskStore((s) => s.tasks);
  const year = useTaskStore((s) => s.selectedYear);
  const [open, setOpen] = useState(false);

  const yearTasks = useMemo(() => tasks.filter((t) => t.year === year), [tasks, year]);
  const total = yearTasks.length;
  const completed = yearTasks.filter((t) => t.status === "COMPLETED").length;
  const pending = total - completed;
  const pct = total ? Math.round((completed / total) * 100) : 0;

  const recent = useMemo(
    () => [...tasks].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 6),
    [tasks],
  );

  const todayISO = new Date().toISOString().slice(0, 10);
  const pendingToday = useMemo(
    () =>
      tasks.filter(
        (t) =>
          t.category !== "MUST_DO_DAILY" &&
          t.status === "PENDING" &&
          t.dueDate &&
          t.dueDate.slice(0, 10) === todayISO,
      ),
    [tasks, todayISO],
  );
  const habitsToday = useMemo(
    () => tasks.filter((t) => t.category === "MUST_DO_DAILY"),
    [tasks],
  );
  const toggleHabit = useToggleHabit();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 sm:flex sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Overview of your {year} tasks and progress.</p>
        </div>
        <Button onClick={() => setOpen(true)} className="shrink-0">
          <Plus className="mr-1.5 h-4 w-4" /> New task
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard
          title="Total tasks"
          value={total}
          icon={ListChecks}
          accent="from-violet-500/20 to-violet-500/0"
          to=""
          onClick={() => useTaskStore.getState().setFilters({ status: "ALL" })}
        />
        <DashboardCard
          title="Pending"
          value={pending}
          icon={Clock}
          accent="from-amber-500/20 to-amber-500/0"
          to=""
          onClick={() => useTaskStore.getState().setFilters({ status: "PENDING" })}
        />
        <DashboardCard
          title="Completed"
          value={completed}
          icon={CheckCircle2}
          accent="from-emerald-500/20 to-emerald-500/0"
          to=""
          onClick={() => useTaskStore.getState().setFilters({ status: "COMPLETED" })}
        />
        <DashboardCard
          title="Completion"
          value={`${pct}%`}
          icon={TrendingUp}
          accent="from-cyan-500/20 to-cyan-500/0"
          hint={`${completed} of ${total} done`}
          to=""
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="min-w-0">
          <CategoryPie tasks={yearTasks} />
        </div>
        <div className="min-w-0 lg:col-span-2">
          <CompletionTrendLine tasks={tasks} />
        </div>
      </div>

      <div className="min-w-0">
        <MonthlyProgressBar tasks={tasks} year={year} />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Pending today</CardTitle>
          <span className="text-xs text-muted-foreground">
            {format(new Date(), "EEE, MMM d")}
          </span>
        </CardHeader>
        <CardContent className="space-y-4">
          {habitsToday.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Habits
              </p>
              <ul className="grid gap-2 sm:grid-cols-2">
                {habitsToday.map((h) => {
                  const done = (h.completions ?? []).includes(todayISO);
                  return (
                    <li
                      key={h.id}
                      className="flex items-center gap-3 rounded-lg border bg-card p-3"
                    >
                      <Checkbox
                        checked={done}
                        onCheckedChange={() => toggleHabit.mutate({ id: h.id, dateISO: todayISO })}
                        aria-label={`Toggle ${h.title}`}
                      />
                      <div className="min-w-0 flex-1">
                        <p
                          className={
                            "truncate text-sm font-medium " +
                            (done ? "text-muted-foreground line-through" : "")
                          }
                        >
                          {h.title}
                        </p>
                      </div>
                      <Flame
                        className={
                          "h-4 w-4 shrink-0 " +
                          (done ? "text-orange-500" : "text-muted-foreground/40")
                        }
                      />
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Tasks due today
            </p>
            {pendingToday.length === 0 ? (
              <EmptyState
                title="Nothing due today"
                description="You're all caught up. Enjoy the day or plan ahead."
              />
            ) : (
              <div className="grid gap-3">
                {pendingToday.map((t) => (
                  <TaskCard key={t.id} task={t} />
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Recent tasks</CardTitle></CardHeader>
        <CardContent className="p-0">
          <ul className="divide-y">
            {recent.map((t) => (
              <li key={t.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{t.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {CATEGORY_LABEL[t.category]}
                    {t.dueDate ? ` · Due ${format(new Date(t.dueDate), "MMM d")}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <PriorityBadge priority={t.priority} />
                  <StatusBadge status={t.status} />
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <TaskModal open={open} onOpenChange={setOpen} />
    </div>
  );
}
