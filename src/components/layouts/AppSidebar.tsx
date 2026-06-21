import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  CalendarRange,
  CalendarDays,
  CalendarClock,
  CheckCircle2,
  Repeat,
  Sparkles,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useTaskStore } from "@/store/taskStore";
import type { TaskCategory } from "@/types/task";
import { format } from "date-fns";

type Item = { title: string; url: string; icon: typeof LayoutDashboard; category?: TaskCategory };

const items: Item[] = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Yearly Tasks", url: "/yearly", icon: CheckCircle2, category: "YEARLY" },
  { title: "Monthly Tasks", url: "/monthly", icon: CalendarRange, category: "MONTHLY" },
  { title: "Weekly Tasks", url: "/weekly", icon: CalendarClock, category: "WEEKLY" },
  { title: "Daily Tasks", url: "/daily", icon: CalendarDays, category: "DAILY" },
  { title: "Must-Do Daily", url: "/must-do", icon: Repeat, category: "MUST_DO_DAILY" },
];

export function AppSidebar() {
  const tasks = useTaskStore((s) => s.tasks);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  // const countOf = (cat?: TaskCategory) =>
  //   cat ? tasks.filter((t) => t.category === cat).length : undefined;

  const today = format(new Date(), "yyyy-MM-dd");

  const countOf = (cat?: TaskCategory) =>
    tasks.filter(
      (t) =>
        t.category === cat &&
        !t.completedAt &&
        (cat !== "DAILY" || t.dueDate === today)
    ).length;

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b">
        <div className="flex items-center gap-2 px-2 py-1.5">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-primary to-primary/60 text-primary-foreground shadow-sm">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <p className="truncate text-sm font-semibold">Saikumar</p>
            <p className="truncate text-xs text-muted-foreground">Plan. Track. Win.</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                // if (item.category === "DAILY") {
                //   const count = countOf(item.category);
                // } else {
                //   const count = countOf(item.category);
                // }
                const count = countOf(item.category);
                const active = pathname === item.url;
                return (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton asChild isActive={active} tooltip={item.title}>
                      <Link to={item.url} className="flex items-center gap-2">
                        <item.icon className="h-4 w-4" />
                        <span className="flex-1">{item.title}</span>
                        {count !== undefined && (
                          <span className="ml-auto rounded-md bg-muted px-1.5 py-0.5 text-xs font-medium text-muted-foreground group-data-[collapsible=icon]:hidden">
                            {count}
                          </span>
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
