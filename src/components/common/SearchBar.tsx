import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useTaskStore } from "@/store/taskStore";

export function SearchBar() {
  const query = useTaskStore((s) => s.searchQuery);
  const setQuery = useTaskStore((s) => s.setSearchQuery);
  return (
    <div className="relative w-full max-w-sm">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search tasks..."
        className="pl-9"
      />
    </div>
  );
}
