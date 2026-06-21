import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format, startOfWeek } from "date-fns";
import { CalendarIcon } from "lucide-react";

import type { Task, TaskCategory } from "@/types/task";
import { MONTHS } from "@/types/task";
import { useTaskStore } from "@/store/taskStore";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateTask, useUpdateTask } from "@/hooks/useTasks";
import { cn } from "@/lib/utils";

const schema = z
  .object({
    title: z.string().min(2, "Title is required"),
    description: z.string().optional(),
    category: z.enum(["YEARLY", "MONTHLY", "WEEKLY", "DAILY", "MUST_DO_DAILY"]),
    priority: z.enum(["HIGH", "MEDIUM", "LOW"]),
    year: z.number().int().min(2000).max(2100),
    month: z.number().int().min(1).max(12).optional(),
    weekStart: z.string().optional(),
    parentId: z.string().optional(),
    dueDate: z.string().optional(),
  })
  .refine((d) => d.category !== "MONTHLY" || !!d.month, {
    message: "Month is required for monthly tasks",
    path: ["month"],
  })
  .refine((d) => d.category !== "WEEKLY" || !!d.weekStart, {
    message: "Week is required for weekly tasks",
    path: ["weekStart"],
  });

type FormValues = z.infer<typeof schema>;

const CURRENT_YEAR = new Date().getFullYear();
const CURRENT_MONTH = new Date().getMonth() + 1;
const YEARS = Array.from({ length: 7 }, (_, i) => CURRENT_YEAR + i);
const NONE = "__none__";

export function TaskModal({
  open,
  onOpenChange,
  task,
  defaultCategory,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  task?: Task;
  defaultCategory?: TaskCategory;
}) {
  const isEdit = !!task;
  const create = useCreateTask();
  const update = useUpdateTask();
  const allTasks = useTaskStore((s) => s.tasks);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      description: "",
      category: defaultCategory ?? "DAILY",
      priority: "MEDIUM",
      year: CURRENT_YEAR,
      month: CURRENT_MONTH,
      weekStart: format(startOfWeek(new Date(), { weekStartsOn: 1 }), "yyyy-MM-dd"),
      parentId: undefined,
      dueDate: undefined,
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        title: task?.title ?? "",
        description: task?.description ?? "",
        category: task?.category ?? defaultCategory ?? "DAILY",
        priority: task?.priority ?? "MEDIUM",
        year: task?.year ?? CURRENT_YEAR,
        month: task?.month ?? new Date().getMonth() + 1,
        weekStart:
          task?.weekStart ??
          format(startOfWeek(new Date(), { weekStartsOn: 1 }), "yyyy-MM-dd"),
        parentId: task?.parentId,
        // dueDate: task?.dueDate,
        dueDate:
          task?.dueDate ??
          (category === "DAILY"
            ? format(new Date(), "yyyy-MM-dd")
            : undefined),
            });
    }
  }, [open, task, defaultCategory, form]);

  const category = form.watch("category");
  const dueDate = form.watch("dueDate");
  const weekStart = form.watch("weekStart");
  const year = form.watch("year");

  // auto select date for DAILY
  useEffect(() => {
    if (category === "DAILY" && !form.getValues("dueDate")) {
      form.setValue(
        "dueDate",
        format(new Date(), "yyyy-MM-dd")
      );
    } else if (category !== "DAILY") {
      form.setValue("dueDate", undefined);
    }
  }, [category, form]);

  const parentOptions = useMemo(() => {
    if (category === "MONTHLY") {
      return allTasks.filter((t) => t.category === "YEARLY" && t.year === year);
    }
    if (category === "WEEKLY") {
      return allTasks.filter((t) => t.category === "MONTHLY" && t.year === year);
    }
    return [];
  }, [category, allTasks, year]);

  const onSubmit = (values: FormValues) => {
    const payload = {
      ...values,
      month: values.category === "MONTHLY" || values.category === "WEEKLY" ? values.month : undefined,
      weekStart: values.category === "WEEKLY" ? values.weekStart : undefined,
      parentId:
        values.parentId && (values.category === "MONTHLY" || values.category === "WEEKLY")
          ? values.parentId
          : undefined,
    };
    if (isEdit && task) {
      update.mutate({ id: task.id, patch: payload });
    } else {
      create.mutate(payload);
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit task" : "Create task"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update the details below." : "Fill in the details to add a new task."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="title">Title</Label>
            <Input id="title" placeholder="e.g. Ship landing page" {...form.register("title")} />
            {form.formState.errors.title && (
              <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" rows={3} placeholder="Optional notes..." {...form.register("description")} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select
                value={category}
                onValueChange={(v) => form.setValue("category", v as TaskCategory, { shouldValidate: true })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="YEARLY">Yearly</SelectItem>
                  <SelectItem value="MONTHLY">Monthly</SelectItem>
                  <SelectItem value="WEEKLY">Weekly</SelectItem>
                  <SelectItem value="DAILY">Daily</SelectItem>
                  <SelectItem value="MUST_DO_DAILY">Must-Do Daily (recurring)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select
                value={form.watch("priority")}
                onValueChange={(v) => form.setValue("priority", v as FormValues["priority"])}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="HIGH">High</SelectItem>
                  <SelectItem value="MEDIUM">Medium</SelectItem>
                  <SelectItem value="LOW">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Year</Label>
              <Select
                value={String(year)}
                onValueChange={(v) => form.setValue("year", Number(v))}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {YEARS.map((y) => (
                    <SelectItem key={y} value={String(y)}>{y}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {(category === "MONTHLY" || category === "WEEKLY") && (
              <div className="space-y-1.5">
                <Label>Month</Label>
                <Select
                  value={String(form.watch("month") ?? "")}
                  onValueChange={(v) => form.setValue("month", Number(v), { shouldValidate: true })}
                >
                  <SelectTrigger><SelectValue placeholder="Select month" /></SelectTrigger>
                  <SelectContent>
                    {MONTHS.map((m, i) => (
                      <SelectItem key={m} value={String(i + 1)}>{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {form.formState.errors.month && (
                  <p className="text-xs text-destructive">{form.formState.errors.month.message}</p>
                )}
              </div>
            )}
          </div>

          {category === "WEEKLY" && (
            <div className="space-y-1.5">
              <Label>Week starting (Mon)</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className={cn("w-full justify-start text-left font-normal", !weekStart && "text-muted-foreground")}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {weekStart ? format(new Date(weekStart), "PPP") : "Pick a week"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    weekStartsOn={1}
                    selected={weekStart ? new Date(weekStart) : undefined}
                    onSelect={(d) => {
                      if (!d) return;
                      const monday = startOfWeek(d, { weekStartsOn: 1 });
                      form.setValue("weekStart", format(monday, "yyyy-MM-dd"), { shouldValidate: true });
                    }}
                    className={cn("p-3 pointer-events-auto")}
                  />
                </PopoverContent>
              </Popover>
              {form.formState.errors.weekStart && (
                <p className="text-xs text-destructive">{form.formState.errors.weekStart.message}</p>
              )}
            </div>
          )}

          {(category === "MONTHLY" || category === "WEEKLY") && (
            <div className="space-y-1.5">
              <Label>
                {category === "MONTHLY" ? "Linked yearly goal (optional)" : "Linked monthly task (optional)"}
              </Label>
              <Select
                value={form.watch("parentId") ?? NONE}
                onValueChange={(v) => form.setValue("parentId", v === NONE ? undefined : v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={parentOptions.length === 0 ? "No options available" : "Select parent"} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>None</SelectItem>
                  {parentOptions.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {parentOptions.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  Create a {category === "MONTHLY" ? "yearly" : "monthly"} task first to link it here.
                </p>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <Label>Due date (optional)</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className={cn("w-full justify-start text-left font-normal", !dueDate && "text-muted-foreground")}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dueDate ? format(new Date(dueDate), "PPP") : "Pick a date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                {/* <Calendar
                  mode="single"
                  selected={dueDate ? new Date(dueDate) : undefined}
                  // onSelect={(d) => form.setValue("dueDate", d?.toISOString())}
                  onSelect={(d) =>
                    form.setValue(
                      "dueDate",
                      d ? format(d, "yyyy-MM-dd") : undefined
                    )
                  }
                  className={cn("p-3 pointer-events-auto")}
                /> */}

                <Calendar
                  mode="single"
                  selected={dueDate ? new Date(dueDate) : undefined}
                  onSelect={(d) =>
                    form.setValue(
                      "dueDate",
                      d ? format(d, "yyyy-MM-dd") : undefined
                    )
                  }
                  disabled={(date) => {
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);

                    return date < today;
                  }}
                  className={cn("p-3 pointer-events-auto")}
                />            
              </PopoverContent>
            </Popover>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{isEdit ? "Save changes" : "Create task"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
