# Task Manager Frontend — Plan

A polished, responsive productivity dashboard for managing Yearly / Monthly / Daily / Must-Do Daily tasks, with analytics, filters, search, and dark mode. Data stays client-side (Zustand + localStorage) with a mock service layer wrapped in React Query.

## Stack adaptations

The project is on **TanStack Start + TanStack Router** (not React Router DOM). I'll use TanStack Router for navigation — same routing concepts, same DX, no React Router DOM. Everything else in your spec stays as requested:

- React 19 + TypeScript + Vite + Tailwind v4
- TanStack Query, Zustand, React Hook Form + Zod
- shadcn/ui (already installed), Lucide, Recharts
- next-themes for dark mode
- sonner for toasts

## Routes (`src/routes/`)

```text
__root.tsx              shell + providers + sidebar layout + theme
index.tsx               Dashboard
yearly.tsx              Yearly Tasks
monthly.tsx             Monthly Tasks (grouped by month)
daily.tsx               Daily Tasks (date-picker driven)
must-do.tsx             Must-Do Daily habit tracker
```

A layout component in `__root.tsx` renders the collapsible sidebar + top header around `<Outlet />`.

## Data layer

- `src/types/task.ts` — Task, TaskCategory, TaskStatus, TaskPriority, FilterState
- `src/data/sampleTasks.ts` — 10 yearly + 20 monthly + 20 daily + 10 must-do, mix of completed/pending, realistic titles
- `src/services/taskService.ts` — mock async CRUD with `setTimeout` delay, reads/writes to Zustand store
- `src/store/taskStore.ts` — Zustand with persist middleware (localStorage). Holds tasks, selectedYear, selectedMonth, searchQuery, filters, sidebarCollapsed. Actions per spec.
- `src/hooks/useTasks.ts` — React Query hooks: `useTasksQuery`, `useCreateTask`, `useUpdateTask`, `useDeleteTask`, `useToggleComplete`. Invalidate `['tasks']` on mutations; toast on success/error.
- `src/hooks/useFilteredTasks.ts` — derived selector applying year/month/range/status/priority/category/search.

For habit streaks: Must-Do tasks store a `completions: string[]` (ISO dates). Streak = consecutive days ending today. Stored alongside the task in the store.

## Components

`src/components/`
- `layouts/AppSidebar.tsx` — shadcn Sidebar, nav with live counts from store, collapsible
- `layouts/AppHeader.tsx` — year select, month select, date-range picker (shadcn Calendar in Popover), SearchBar, ThemeToggle
- `common/ThemeToggle.tsx`, `SearchBar.tsx`, `DateRangePicker.tsx`, `EmptyState.tsx`, `LoadingSkeleton.tsx`, `ConfirmationDialog.tsx` (AlertDialog wrapper)
- `tasks/TaskCard.tsx`, `TaskList.tsx`, `TaskModal.tsx` (RHF + Zod, conditional Month field), `StatusBadge.tsx`, `PriorityBadge.tsx`
- `dashboard/DashboardCard.tsx`, `ProgressCard.tsx`, `CategoryPie.tsx`, `CompletionTrendLine.tsx`, `MonthlyProgressBar.tsx`, `RecentTasks.tsx`

## Pages

- **Dashboard** — 4 summary cards (Total / Pending / Completed / % complete) + 3 Recharts panels + Recent Tasks list
- **Yearly** — card grid, Tabs for All/Pending/Completed, sort dropdown (Newest/Oldest/Priority), "+ New" opens TaskModal pre-set to YEARLY
- **Monthly** — sections grouped by month with Pending/Completed subsections inside each
- **Daily** — date picker on top, Pending/Completed sections for that date
- **Must-Do Daily** — habit cards with current streak, longest streak, today's done/undone toggle, overall completion widget

## UX details

- Tailwind v4 tokens already in `src/styles.css`; I'll add a couple of accent tokens and a subtle gradient for dashboard cards. No hardcoded colors in components.
- Smooth transitions, hover lift on cards, rounded-xl, soft shadows
- Toasts via sonner: created/updated/deleted/completed
- AlertDialog confirms before delete
- Empty states with icon + message + CTA
- Skeletons during initial load
- Fully responsive: sidebar collapses to icon rail on tablet, sheet on mobile; header wraps with `grid-cols-[minmax(0,1fr)_auto]` pattern

## Validation (TaskModal)

Zod schema: title required (min 2), category required, year required, priority required, month required iff category === MONTHLY, dueDate optional ISO.

## SEO / head

Each route sets its own `head()` with title + description.

## Out of scope (confirm if you want these too)

- Real backend / auth (Lovable Cloud) — currently mock + localStorage
- Drag-and-drop reordering
- Multi-user / sharing
- Export / import

Reply "go" to build, or tell me what to adjust.