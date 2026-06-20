import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Flame, Pencil, Plus, Trash2, Trophy } from "lucide-react";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { PriorityBadge } from "@/components/tasks/PriorityBadge";
import { TaskModal } from "@/components/tasks/TaskModal";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { useTaskStore } from "@/store/taskStore";
import { useDeleteTask, useToggleHabit } from "@/hooks/useTasks";
import type { Task } from "@/types/task";

export const Route = createFileRoute("/must-do")({
  head: () => ({
    meta: [
      { title: "Must-Do Daily — Saikumar" },
      { name: "description", content: "Track daily habits, current streaks, and best streaks." },
      { property: "og:title", content: "Must-Do Daily — Saikumar" },
      { property: "og:description", content: "Track daily habits, current streaks, and best streaks." },
    ],
  }),
  component: MustDoPage,
});

function streakInfo(completions: string[] = []) {
  const set = new Set(completions);
  // current streak: count backward from today
  let current = 0;
  const cursor = new Date();
  while (set.has(format(cursor, "yyyy-MM-dd"))) {
    current++;
    cursor.setDate(cursor.getDate() - 1);
  }
  // longest streak: scan sorted dates
  const sorted = [...set].sort();
  let longest = 0;
  let run = 0;
  let prev: Date | null = null;
  for (const s of sorted) {
    const d = new Date(s);
    if (prev) {
      const diff = Math.round((+d - +prev) / 86400000);
      run = diff === 1 ? run + 1 : 1;
    } else {
      run = 1;
    }
    longest = Math.max(longest, run);
    prev = d;
  }
  return { current, longest };
}

function HabitCard({ task }: { task: Task }) {
  const toggleHabit = useToggleHabit();
  const del = useDeleteTask();
  const [edit, setEdit] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const today = format(new Date(), "yyyy-MM-dd");
  const doneToday = task.completions?.includes(today) ?? false;
  const { current, longest } = useMemo(() => streakInfo(task.completions), [task.completions]);

  return (
    <Card className="group relative overflow-hidden p-5">
      <div className="flex items-start gap-3">
        <Checkbox
          checked={doneToday}
          onCheckedChange={() => toggleHabit.mutate({ id: task.id, dateISO: today })}
          className="mt-1"
          aria-label="Toggle today"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="text-sm font-semibold leading-snug">{task.title}</h3>
            <PriorityBadge priority={task.priority} />
          </div>
          {task.description && (
            <p className="mt-1 text-sm text-muted-foreground">{task.description}</p>
          )}
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-amber-500/10 px-3 py-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-300">
                <Flame className="h-3.5 w-3.5" />
                Current streak
              </div>
              <p className="mt-0.5 text-xl font-bold text-amber-700 dark:text-amber-200">{current}d</p>
            </div>
            <div className="rounded-lg bg-violet-500/10 px-3 py-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-violet-700 dark:text-violet-300">
                <Trophy className="h-3.5 w-3.5" />
                Longest
              </div>
              <p className="mt-0.5 text-xl font-bold text-violet-700 dark:text-violet-200">{longest}d</p>
            </div>
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setEdit(true)} aria-label="Edit">
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8 text-destructive hover:text-destructive"
            onClick={() => setConfirm(true)}
            aria-label="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <TaskModal open={edit} onOpenChange={setEdit} task={task} />
      <ConfirmationDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="Delete this habit?"
        description="This will remove the habit and its streak history."
        confirmLabel="Delete"
        destructive
        onConfirm={() => del.mutate(task.id)}
      />
    </Card>
  );
}

function MustDoPage() {
  const tasks = useTaskStore((s) => s.tasks);
  const search = useTaskStore((s) => s.searchQuery);
  const habits = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter(
      (t) =>
        t.category === "MUST_DO_DAILY" &&
        (!q || `${t.title} ${t.description ?? ""}`.toLowerCase().includes(q)),
    );
  }, [tasks, search]);

  const [open, setOpen] = useState(false);

  const today = format(new Date(), "yyyy-MM-dd");
  const doneToday = habits.filter((h) => h.completions?.includes(today)).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 sm:flex sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-bold tracking-tight">Must-do daily</h1>
          <p className="text-sm text-muted-foreground">
            {doneToday} of {habits.length} habits done today.
          </p>
        </div>
        <Button onClick={() => setOpen(true)} className="shrink-0">
          <Plus className="mr-1.5 h-4 w-4" /> New habit
        </Button>
      </div>

      {habits.length === 0 ? (
        <EmptyState
          title="No habits yet"
          description="Add a recurring habit to start building streaks."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {habits.map((h) => (
            <HabitCard key={h.id} task={h} />
          ))}
        </div>
      )}

      <TaskModal open={open} onOpenChange={setOpen} defaultCategory="MUST_DO_DAILY" />
    </div>
  );
}
