import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { format } from "date-fns";
import { CheckCircle2, Clock, ListChecks, TrendingUp } from "lucide-react";

import { useTaskStore } from "@/store/taskStore";
import { DashboardCard } from "@/components/dashboard/DashboardCard";
import {
  CategoryPie,
  CompletionTrendLine,
  MonthlyProgressBar,
} from "@/components/dashboard/Charts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/tasks/StatusBadge";
import { PriorityBadge } from "@/components/tasks/PriorityBadge";
import { CATEGORY_LABEL } from "@/types/task";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Momentum" },
      { name: "description", content: "Your productivity overview: tasks, progress, and analytics at a glance." },
      { property: "og:title", content: "Dashboard — Momentum" },
      { property: "og:description", content: "Your productivity overview: tasks, progress, and analytics at a glance." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const tasks = useTaskStore((s) => s.tasks);
  const year = useTaskStore((s) => s.selectedYear);

  const yearTasks = useMemo(() => tasks.filter((t) => t.year === year), [tasks, year]);
  const total = yearTasks.length;
  const completed = yearTasks.filter((t) => t.status === "COMPLETED").length;
  const pending = total - completed;
  const pct = total ? Math.round((completed / total) * 100) : 0;

  const recent = useMemo(
    () => [...tasks].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 6),
    [tasks],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Overview of your {year} tasks and progress.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard title="Total tasks" value={total} icon={ListChecks} accent="from-violet-500/20 to-violet-500/0" />
        <DashboardCard title="Pending" value={pending} icon={Clock} accent="from-amber-500/20 to-amber-500/0" />
        <DashboardCard title="Completed" value={completed} icon={CheckCircle2} accent="from-emerald-500/20 to-emerald-500/0" />
        <DashboardCard title="Completion" value={`${pct}%`} icon={TrendingUp} accent="from-cyan-500/20 to-cyan-500/0" hint={`${completed} of ${total} done`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <CategoryPie tasks={yearTasks} />
        <div className="lg:col-span-2">
          <CompletionTrendLine tasks={tasks} />
        </div>
      </div>

      <MonthlyProgressBar tasks={tasks} year={year} />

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
    </div>
  );
}
