import type { Task } from "@/types/task";
import { TaskCard } from "@/components/tasks/TaskCard";
import { EmptyState } from "@/components/common/EmptyState";

export function TaskList({ tasks, emptyTitle = "No tasks found", emptyDescription }: {
  tasks: Task[];
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  if (tasks.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }
  return (
    <div className="grid gap-3">
      {tasks.map((t) => (
        <TaskCard key={t.id} task={t} />
      ))}
    </div>
  );
}
