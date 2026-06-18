import { Check, Clock } from "lucide-react";
import type { TaskStatus } from "@/types/task";
import { cn } from "@/lib/utils";

export function StatusBadge({ status }: { status: TaskStatus }) {
  const isDone = status === "COMPLETED";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
        isDone
          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          : "bg-amber-500/10 text-amber-600 dark:text-amber-400",
      )}
    >
      {isDone ? <Check className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
      {isDone ? "Completed" : "Pending"}
    </span>
  );
}
