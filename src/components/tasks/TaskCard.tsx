import { useState } from "react";
import { Pencil, Trash2, Calendar as CalendarIcon, Link2 } from "lucide-react";
import { format } from "date-fns";
import type { Task } from "@/types/task";
import { CATEGORY_LABEL, MONTHS } from "@/types/task";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { StatusBadge } from "@/components/tasks/StatusBadge";
import { PriorityBadge } from "@/components/tasks/PriorityBadge";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { TaskModal } from "@/components/tasks/TaskModal";
import { useDeleteTask, useToggleComplete } from "@/hooks/useTasks";
import { useTaskStore } from "@/store/taskStore";
import { cn } from "@/lib/utils";

export function TaskCard({ task }: { task: Task }) {
  const [editOpen, setEditOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const toggle = useToggleComplete();
  const del = useDeleteTask();
  const parent = useTaskStore((s) =>
    task.parentId ? s.tasks.find((t) => t.id === task.parentId) : undefined,
  );

  const isDone = task.status === "COMPLETED";

  return (
    <Card className="group relative gap-0 overflow-hidden p-0 transition-all hover:shadow-md hover:-translate-y-0.5">
      <div className="flex items-start gap-3 p-4">
        <Checkbox
          checked={isDone}
          onCheckedChange={() => toggle.mutate(task.id)}
          className="mt-1"
          aria-label="Toggle complete"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3
              className={cn(
                "text-sm font-semibold leading-snug text-foreground",
                isDone && "text-muted-foreground line-through",
              )}
            >
              {task.title}
            </h3>
            <div className="flex shrink-0 items-center gap-1.5">
              <PriorityBadge priority={task.priority} />
              <StatusBadge status={task.status} />
            </div>
          </div>
          {task.description && (
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{task.description}</p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="rounded-md bg-muted px-2 py-0.5">{CATEGORY_LABEL[task.category]}</span>
            <span>{task.year}</span>
            {task.month && <span>{MONTHS[task.month - 1]}</span>}
            {task.dueDate && (
              <span className="inline-flex items-center gap-1">
                <CalendarIcon className="h-3 w-3" />
                {format(new Date(task.dueDate), "MMM d, yyyy")}
              </span>
            )}
            {parent && (
              <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 text-primary">
                <Link2 className="h-3 w-3" />
                {parent.title}
              </span>
            )}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setEditOpen(true)} aria-label="Edit">
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8 text-destructive hover:text-destructive"
            onClick={() => setConfirmOpen(true)}
            aria-label="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <TaskModal open={editOpen} onOpenChange={setEditOpen} task={task} />
      <ConfirmationDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete this task?"
        description="This action cannot be undone."
        confirmLabel="Delete"
        destructive
        onConfirm={() => del.mutate(task.id)}
      />
    </Card>
  );
}
