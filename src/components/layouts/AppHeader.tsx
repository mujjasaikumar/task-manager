import { SidebarTrigger } from "@/components/ui/sidebar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SearchBar } from "@/components/common/SearchBar";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { DateRangePicker } from "@/components/common/DateRangePicker";
import { useTaskStore } from "@/store/taskStore";
import { MONTHS } from "@/types/task";

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 7 }, (_, i) => CURRENT_YEAR - 2 + i);

export function AppHeader() {
  const year = useTaskStore((s) => s.selectedYear);
  const setYear = useTaskStore((s) => s.setYear);
  const month = useTaskStore((s) => s.selectedMonth);
  const setMonth = useTaskStore((s) => s.setMonth);

  return (
    <header className="sticky top-0 z-20 flex flex-col gap-2 border-b bg-background/80 px-4 py-3 backdrop-blur-md md:flex-row md:items-center md:gap-3">
      <div className="flex items-center gap-2">
        <SidebarTrigger />
        <div className="md:hidden">
          <SearchBar />
        </div>
      </div>

      <div className="hidden flex-1 md:block">
        <SearchBar />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Select value={String(year)} onValueChange={(v) => setYear(Number(v))}>
          <SelectTrigger className="h-9 w-[100px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            {YEARS.map((y) => (
              <SelectItem key={y} value={String(y)}>{y}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={month === null ? "all" : String(month)}
          onValueChange={(v) => setMonth(v === "all" ? null : Number(v))}
        >
          <SelectTrigger className="h-9 w-[140px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All months</SelectItem>
            {MONTHS.map((m, i) => (
              <SelectItem key={m} value={String(i + 1)}>{m}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* <DateRangePicker /> */} 
        {/* commented date range picker, can be added later */}
        <ThemeToggle />
      </div>
    </header>
  );
}
