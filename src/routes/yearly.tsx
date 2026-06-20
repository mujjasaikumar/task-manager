import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { TaskList } from "@/components/tasks/TaskList";
import { TaskModal } from "@/components/tasks/TaskModal";
import { useFilteredTasks } from "@/hooks/useFilteredTasks";
import { useTasksQuery } from "@/hooks/useTasks";

export const Route = createFileRoute("/yearly")({
  head: () => ({
    meta: [
      { title: "Yearly Tasks — Saikumar" },
      { name: "description", content: "Track your annual goals and yearly milestones." },
      { property: "og:title", content: "Yearly Tasks — Saikumar" },
      { property: "og:description", content: "Track your annual goals and yearly milestones." },
    ],
  }),
  component: YearlyPage,
});

type Sort = "newest" | "oldest" | "priority";
type Filter = "all" | "pending" | "completed";

const priorityWeight = { HIGH: 0, MEDIUM: 1, LOW: 2 } as const;

function YearlyPage() {
  // const tasks = useFilteredTasks({ category: "YEARLY", applyMonth: false });
  const { data: allTasks = [] } = useTasksQuery();
  const tasks = useFilteredTasks(allTasks, {
    category: "YEARLY",
    applyMonth: false,
  });
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("newest");
  const [open, setOpen] = useState(false);

  const visible = useMemo(() => {
    let list = tasks;
    if (filter === "pending") list = list.filter((t) => t.status === "PENDING");
    if (filter === "completed") list = list.filter((t) => t.status === "COMPLETED");
    list = [...list].sort((a, b) => {
      if (sort === "newest") return +new Date(b.createdAt) - +new Date(a.createdAt);
      if (sort === "oldest") return +new Date(a.createdAt) - +new Date(b.createdAt);
      return priorityWeight[a.priority] - priorityWeight[b.priority];
    });
    return list;
  }, [tasks, filter, sort]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 sm:flex sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-bold tracking-tight">Yearly tasks</h1>
          <p className="text-sm text-muted-foreground">Annual goals that define your year.</p>
        </div>
        <Button onClick={() => setOpen(true)} className="shrink-0">
          <Plus className="mr-1.5 h-4 w-4" /> New goal
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
          </TabsList>
        </Tabs>

        <Select value={sort} onValueChange={(v) => setSort(v as Sort)}>
          <SelectTrigger className="h-9 w-[160px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest first</SelectItem>
            <SelectItem value="oldest">Oldest first</SelectItem>
            <SelectItem value="priority">Priority</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <TaskList
        tasks={visible}
        emptyTitle="No yearly goals yet"
        emptyDescription="Create your first big goal for the year."
      />

      <TaskModal open={open} onOpenChange={setOpen} defaultCategory="YEARLY" />
    </div>
  );
}
