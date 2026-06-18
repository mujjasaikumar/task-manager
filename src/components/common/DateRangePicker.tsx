import { useState } from "react";
import { CalendarIcon, X } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useTaskStore } from "@/store/taskStore";
import { cn } from "@/lib/utils";

export function DateRangePicker() {
  const filters = useTaskStore((s) => s.filters);
  const setFilters = useTaskStore((s) => s.setFilters);
  const [open, setOpen] = useState(false);
  const from = filters.dateRange.from ? new Date(filters.dateRange.from) : undefined;
  const to = filters.dateRange.to ? new Date(filters.dateRange.to) : undefined;

  const label = from && to
    ? `${format(from, "MMM d")} – ${format(to, "MMM d")}`
    : from
      ? `From ${format(from, "MMM d")}`
      : "Date range";

  return (
    <div className="flex items-center gap-1">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className={cn("justify-start text-left font-normal", !from && "text-muted-foreground")}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {label}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          <Calendar
            mode="range"
            selected={{ from, to }}
            onSelect={(r) =>
              setFilters({
                dateRange: {
                  from: r?.from?.toISOString(),
                  to: r?.to?.toISOString(),
                },
              })
            }
            numberOfMonths={2}
            className={cn("p-3 pointer-events-auto")}
          />
        </PopoverContent>
      </Popover>
      {(from || to) && (
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => setFilters({ dateRange: {} })}
          aria-label="Clear date range"
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
