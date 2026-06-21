import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { CalendarIcon, Plus, Repeat } from "lucide-react";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { TaskList } from "@/components/tasks/TaskList";
import { TaskModal } from "@/components/tasks/TaskModal";
import { PriorityBadge } from "@/components/tasks/PriorityBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { useTaskStore } from "@/store/taskStore";
import { useToggleHabit } from "@/hooks/useTasks";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/daily")({
  head: () => ({
    meta: [
      { title: "Daily Tasks — Saikumar" },
      { name: "description", content: "Custom daily tasks plus recurring habits, organized by date." },
      { property: "og:title", content: "Daily Tasks — Saikumar" },
      { property: "og:description", content: "Custom daily tasks plus recurring habits, organized by date." },
    ],
  }),
  component: DailyPage,
});

function DailyPage() {
  const tasks = useTaskStore((s) => s.tasks);
  const toggleHabit = useToggleHabit();
  const search = useTaskStore((s) => s.searchQuery);
  const [date, setDate] = useState<Date>(new Date());
  const [open, setOpen] = useState(false);

  const dayKey = format(date, "yyyy-MM-dd");
  const q = search.trim().toLowerCase();

  const todays = useMemo(() => {
    return tasks.filter((t) => {
      if (t.category !== "DAILY") return false;
      if (!t.dueDate || t.dueDate.slice(0, 10) !== dayKey) return false;
      if (q && !`${t.title} ${t.description ?? ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tasks, dayKey, q]);

  const all_tasks = useMemo(() => {
    return tasks.filter((t) => {
      if (t.category !== "DAILY") return false;
      if (!t.dueDate) return false;
      if (q && !`${t.title} ${t.description ?? ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tasks, q]);

  const recurring = useMemo(() => {
    return tasks.filter((t) => {
      if (t.category !== "MUST_DO_DAILY") return false;
      if (q && !`${t.title} ${t.description ?? ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tasks, q]);

  const pending = todays.filter((t) => t.status === "PENDING");
  const completed = all_tasks.filter((t) => t.status === "COMPLETED");
  // const completed = todays.filter((t) => t.status === "COMPLETED");

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 sm:flex sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-bold tracking-tight">Daily tasks</h1>
          <p className="text-sm text-muted-foreground">{format(date, "EEEE, MMMM d, yyyy")}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className={cn("justify-start text-left font-normal")}>
                <CalendarIcon className="mr-2 h-4 w-4" />
                {format(date, "PPP")}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="single"
                selected={date}
                onSelect={(d) => d && setDate(d)}
                className={cn("p-3 pointer-events-auto")}
              />
            </PopoverContent>
          </Popover>
          <Button onClick={() => setOpen(true)}>
            <Plus className="mr-1.5 h-4 w-4" /> New task
          </Button>
        </div>
      </div>

      {recurring.length > 0 && (
        <section className="space-y-2">
          <h3 className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            <Repeat className="h-3.5 w-3.5" /> Recurring · {recurring.length}
          </h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {recurring.map((t) => {
              const done = t.completions?.includes(dayKey) ?? false;
              return (
                <Card key={t.id} className="flex flex-row items-center gap-3 p-3">
                  <Checkbox
                    checked={done}
                    onCheckedChange={() => toggleHabit.mutate({ id: t.id, dateISO: dayKey })}
                    aria-label={`Toggle ${t.title} for ${dayKey}`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className={cn("truncate text-sm font-medium", done && "text-muted-foreground line-through")}>
                      {t.title}
                    </p>
                  </div>
                  <PriorityBadge priority={t.priority} />
                </Card>
              );
            })}
          </div>
        </section>
      )}

      <section className="space-y-2">
        <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Custom · Pending · {pending.length}
        </h3>
        {pending.length === 0 ? (
          <EmptyState title="Nothing pending" description="You're all caught up for today." />
        ) : (
          <TaskList tasks={pending} />
        )}
      </section>

      {completed.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Custom · Completed · {completed.length}
          </h3>
          <TaskList tasks={completed} />
        </section>
      )}

      <TaskModal open={open} onOpenChange={setOpen} defaultCategory="DAILY" />
    </div>
  );
}
