import type { LucideIcon } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function DashboardCard({
  title,
  value,
  icon: Icon,
  hint,
  accent = "from-primary/15 to-primary/5",
  to,
  onClick,
}: {
  title: string;
  value: string | number;
  icon: LucideIcon;
  hint?: string;
  accent?: string;
  to?: string;
  onClick?: () => void;
}) {
  const inner = (
    <Card
      className={cn(
        "relative overflow-hidden p-5 transition-all",
        (to || onClick) && "cursor-pointer hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring",
      )}
    >
      <div className={cn("pointer-events-none absolute inset-0 bg-gradient-to-br opacity-60", accent)} />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-foreground">{value}</p>
          {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
        </div>
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-background/80 shadow-sm">
          <Icon className="h-5 w-5 text-primary" />
        </div>
      </div>
    </Card>
  );

  if (to) {
    return (
      <Link to={to} onClick={onClick} className="block rounded-xl outline-none">
        {inner}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="block w-full rounded-xl text-left outline-none">
        {inner}
      </button>
    );
  }
  return inner;
}
