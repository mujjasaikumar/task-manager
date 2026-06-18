import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { CalendarIcon, Plus } from "lucide-react";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { TaskList } from "@/components/tasks/TaskList";
import { TaskModal } from "@/components/tasks/TaskModal";
import { useTaskStore } from "@/store/taskStore";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/daily")({
  head: () => ({
    meta: [
      { title: "Daily Tasks — Momentum" },
      { name: "description", content: "Manage daily tasks by date with a clean calendar view." },
      { property: "og:title", content: "Daily Tasks — Momentum" },
      { property: "og:description", content: "Manage daily tasks by date with a clean calendar view." },
    ],
  }),
  component: DailyPage,
});

function DailyPage() {
  const tasks = useTaskStore((s) => s.tasks);
  const search = useTaskStore((s) => s.searchQuery);
  const [date, setDate] = useState<Date>(new Date());
  const [open, setOpen] = useState(false);

  const dayKey = format(date, "yyyy-MM-dd");

  const todays = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      if (t.category !== "DAILY") return false;
      if (!t.dueDate || t.dueDate.slice(0, 10) !== dayKey) return false;
      if (q && !`${t.title} ${t.description ?? ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tasks, dayKey, search]);

  const pending = todays.filter((t) => t.status === "PENDING");
  const completed = todays.filter((t) => t.status === "COMPLETED");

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

      <section className="space-y-2">
        <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Pending · {pending.length}
        </h3>
        <TaskList tasks={pending} emptyTitle="Nothing pending" emptyDescription="You're all caught up for today." />
      </section>

      <section className="space-y-2">
        <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Completed · {completed.length}
        </h3>
        {completed.length > 0 && <TaskList tasks={completed} />}
      </section>

      <TaskModal open={open} onOpenChange={setOpen} defaultCategory="DAILY" />
    </div>
  );
}
