import type { TaskPriority } from "@/types/task";
import { cn } from "@/lib/utils";

const STYLES: Record<TaskPriority, string> = {
  HIGH: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  MEDIUM: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  LOW: "bg-slate-500/10 text-slate-600 dark:text-slate-300",
};

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize",
        STYLES[priority],
      )}
    >
      {priority.toLowerCase()}
    </span>
  );
}
