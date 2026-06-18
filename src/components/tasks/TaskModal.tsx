import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";

import type { Task, TaskCategory } from "@/types/task";
import { MONTHS } from "@/types/task";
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
    category: z.enum(["YEARLY", "MONTHLY", "DAILY", "MUST_DO_DAILY"]),
    priority: z.enum(["HIGH", "MEDIUM", "LOW"]),
    year: z.number().int().min(2000).max(2100),
    month: z.number().int().min(1).max(12).optional(),
    dueDate: z.string().optional(),
  })
  .refine((d) => d.category !== "MONTHLY" || !!d.month, {
    message: "Month is required for monthly tasks",
    path: ["month"],
  });

type FormValues = z.infer<typeof schema>;

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 7 }, (_, i) => CURRENT_YEAR - 2 + i);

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

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      description: "",
      category: defaultCategory ?? "DAILY",
      priority: "MEDIUM",
      year: CURRENT_YEAR,
      month: new Date().getMonth() + 1,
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
        dueDate: task?.dueDate,
      });
    }
  }, [open, task, defaultCategory, form]);

  const category = form.watch("category");
  const dueDate = form.watch("dueDate");

  const onSubmit = (values: FormValues) => {
    const payload = {
      ...values,
      month: values.category === "MONTHLY" ? values.month : undefined,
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
      <DialogContent className="max-w-lg">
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
                  <SelectItem value="DAILY">Daily</SelectItem>
                  <SelectItem value="MUST_DO_DAILY">Must-Do Daily</SelectItem>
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
                value={String(form.watch("year"))}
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

            {category === "MONTHLY" && (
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

          <div className="space-y-1.5">
            <Label>Due date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn("w-full justify-start text-left font-normal", !dueDate && "text-muted-foreground")}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dueDate ? format(new Date(dueDate), "PPP") : "Pick a date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={dueDate ? new Date(dueDate) : undefined}
                  onSelect={(d) => form.setValue("dueDate", d?.toISOString())}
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
