import { useMemo } from "react";
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  BarChart, Bar,
} from "recharts";
import { format, subDays, startOfMonth } from "date-fns";
import type { Task } from "@/types/task";
import { CATEGORY_LABEL } from "@/types/task";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const COLORS = ["#7c3aed", "#06b6d4", "#f59e0b", "#10b981", "#ef4444"];

/**
 * Wraps a Recharts ResponsiveContainer with explicit min dimensions so it never
 * tries to measure a 0×0 parent (Recharts logs "width(-1) height(-1)" in that case).
 */
function ChartBox({ children }: { children: React.ReactElement }) {
  return (
    <div className="h-[260px] w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={240}>
        {children}
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryPie({ tasks }: { tasks: Task[] }) {
  const data = useMemo(() => {
    const counts: Record<string, number> = { YEARLY: 0, MONTHLY: 0, WEEKLY: 0, DAILY: 0, MUST_DO_DAILY: 0 };
    tasks.forEach((t) => { counts[t.category] = (counts[t.category] ?? 0) + 1; });
    return Object.entries(counts)
      .filter(([, v]) => v > 0)
      .map(([k, v]) => ({ name: CATEGORY_LABEL[k as keyof typeof CATEGORY_LABEL], value: v }));
  }, [tasks]);

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Tasks by category</CardTitle></CardHeader>
      <CardContent className="min-w-0">
        <ChartBox>
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" outerRadius={80} innerRadius={45} paddingAngle={2}>
              {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8 }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
          </PieChart>
        </ChartBox>
      </CardContent>
    </Card>
  );
}

export function CompletionTrendLine({ tasks }: { tasks: Task[] }) {
  const data = useMemo(() => {
    const days = Array.from({ length: 14 }, (_, i) => subDays(new Date(), 13 - i));
    return days.map((d) => {
      const key = format(d, "yyyy-MM-dd");
      const completed = tasks.filter(
        (t) => t.completedAt && t.completedAt.slice(0, 10) === key,
      ).length;
      return { date: format(d, "MMM d"), completed };
    });
  }, [tasks]);

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Completion trend (14d)</CardTitle></CardHeader>
      <CardContent className="min-w-0">
        <ChartBox>
          <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis dataKey="date" fontSize={11} stroke="currentColor" className="text-muted-foreground" />
            <YAxis fontSize={11} stroke="currentColor" allowDecimals={false} className="text-muted-foreground" />
            <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8 }} />
            <Line type="monotone" dataKey="completed" stroke="#7c3aed" strokeWidth={2.5} dot={{ r: 3 }} />
          </LineChart>
        </ChartBox>
      </CardContent>
    </Card>
  );
}

export function MonthlyProgressBar({ tasks, year }: { tasks: Task[]; year: number }) {
  const data = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const monthDate = startOfMonth(new Date(year, i, 1));
      const completed = tasks.filter((t) => {
        if (!t.completedAt) return false;
        const d = new Date(t.completedAt);
        return d.getFullYear() === year && d.getMonth() === i;
      }).length;
      return { month: format(monthDate, "MMM"), completed };
    });
  }, [tasks, year]);

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Monthly progress ({year})</CardTitle></CardHeader>
      <CardContent className="min-w-0">
        <ChartBox>
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis dataKey="month" fontSize={11} stroke="currentColor" className="text-muted-foreground" />
            <YAxis fontSize={11} stroke="currentColor" allowDecimals={false} className="text-muted-foreground" />
            <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8 }} />
            <Bar dataKey="completed" fill="#7c3aed" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ChartBox>
      </CardContent>
    </Card>
  );
}
