import type { Task } from "@/types/task";

const now = new Date();
const Y = now.getFullYear();
const iso = (d: Date) => d.toISOString();
const dayISO = (d: Date) => d.toISOString().slice(0, 10);

const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
};

let idc = 0;
const id = () => `t_${Date.now().toString(36)}_${idc++}`;

const make = (t: Partial<Task> & Pick<Task, "title" | "category">): Task => ({
  id: id(),
  title: t.title,
  description: t.description,
  category: t.category,
  status: t.status ?? "PENDING",
  priority: t.priority ?? "MEDIUM",
  year: t.year ?? Y,
  month: t.month,
  dueDate: t.dueDate,
  createdAt: t.createdAt ?? iso(daysAgo(Math.floor(Math.random() * 30))),
  completedAt: t.completedAt,
  completions: t.completions,
});

const yearly: Task[] = ([
  { title: "Crack a MAANG interview", description: "DSA daily, mock interviews monthly", priority: "HIGH" },
  { title: "Read 12 books", description: "One book per month", priority: "MEDIUM" },
  { title: "Build a portfolio website", priority: "HIGH", status: "COMPLETED", completedAt: iso(daysAgo(10)) },
  { title: "Save ₹5,00,000", priority: "HIGH" },
  { title: "Run a half marathon", priority: "MEDIUM" },
  { title: "Launch a SaaS side project", priority: "HIGH" },
  { title: "Learn system design", priority: "MEDIUM", status: "COMPLETED", completedAt: iso(daysAgo(40)) },
  { title: "Visit 3 new countries", priority: "LOW" },
  { title: "Contribute to open source", priority: "MEDIUM" },
  { title: "Get AWS certified", priority: "HIGH" },
] satisfies TaskPartial[]).map((t) => make({ ...t, category: "YEARLY" }));

type TaskPartial = Partial<Task> & { title: string };
const monthlyTitles: Array<[string, number, TaskPartial]> = [
  ["Complete Redis course", 1, { title: "", priority: "HIGH" }],
  ["Build a URL shortener", 1, { title: "", priority: "MEDIUM", status: "COMPLETED" }],
  ["Read 'Designing Data-Intensive Applications' ch. 1-4", 1, { title: "", priority: "MEDIUM" }],
  ["Refactor portfolio site", 2, { title: "", priority: "LOW" }],
  ["Learn Kubernetes basics", 2, { title: "", priority: "HIGH" }],
  ["Update resume", 2, { title: "", priority: "MEDIUM", status: "COMPLETED" }],
  ["Ship blog post on caching", 3, { title: "", priority: "MEDIUM" }],
  ["Finish Next.js course", 3, { title: "", priority: "HIGH" }],
  ["Set up CI/CD pipeline", 3, { title: "", priority: "MEDIUM" }],
  ["Solve 50 LeetCode problems", 4, { title: "", priority: "HIGH" }],
  ["Mock interview week", 4, { title: "", priority: "HIGH" }],
  ["Open-source PR", 5, { title: "", priority: "MEDIUM" }],
  ["Read 'Atomic Habits'", 5, { title: "", priority: "LOW", status: "COMPLETED" }],
  ["Design system audit", 6, { title: "", priority: "MEDIUM" }],
  ["Refactor auth flow", 6, { title: "", priority: "HIGH" }],
  ["Investment review", 7, { title: "", priority: "LOW" }],
  ["Write 2 case studies", 8, { title: "", priority: "MEDIUM" }],
  ["Speak at local meetup", 9, { title: "", priority: "HIGH" }],
  ["Year-end retrospective", 12, { title: "", priority: "MEDIUM" }],
  ["Plan next year's goals", 12, { title: "", priority: "HIGH" }],
];

const monthly: Task[] = monthlyTitles.map(([title, month, extra]) =>
  make({
    ...extra,
    title,
    category: "MONTHLY",
    month,
    completedAt: extra.status === "COMPLETED" ? iso(daysAgo(5)) : undefined,
  }),
);

const dailyTitles: Array<[string, number, TaskPartial]> = [
  ["Standup at 10am", 0, { title: "", priority: "MEDIUM", status: "COMPLETED" }],
  ["Code review for PR #214", 0, { title: "", priority: "HIGH" }],
  ["Write design doc draft", 0, { title: "", priority: "HIGH" }],
  ["Reply to Slack threads", 0, { title: "", priority: "LOW", status: "COMPLETED" }],
  ["Pair programming session", 1, { title: "", priority: "MEDIUM" }],
  ["Grocery shopping", 1, { title: "", priority: "LOW" }],
  ["Call dentist", 2, { title: "", priority: "MEDIUM" }],
  ["Plan sprint retro", 2, { title: "", priority: "HIGH", status: "COMPLETED" }],
  ["Read system design chapter", 3, { title: "", priority: "MEDIUM" }],
  ["Deploy to staging", 3, { title: "", priority: "HIGH" }],
  ["Investor update email", 4, { title: "", priority: "HIGH" }],
  ["1:1 with manager", 4, { title: "", priority: "MEDIUM", status: "COMPLETED" }],
  ["Pay credit card bill", 5, { title: "", priority: "HIGH" }],
  ["Laundry", 5, { title: "", priority: "LOW" }],
  ["Review pull requests", 6, { title: "", priority: "MEDIUM", status: "COMPLETED" }],
  ["Plan weekend trip", 6, { title: "", priority: "LOW" }],
  ["Tax document scan", 7, { title: "", priority: "MEDIUM" }],
  ["Book flight tickets", 7, { title: "", priority: "HIGH" }],
  ["Write weekly blog post", 8, { title: "", priority: "MEDIUM" }],
  ["Backup laptop", 8, { title: "", priority: "LOW", status: "COMPLETED" }],
];

const daily: Task[] = dailyTitles.map(([title, offset, extra]) => {
  const d = daysAgo(offset);
  return make({
    ...extra,
    title,
    category: "DAILY",
    dueDate: dayISO(d),
    createdAt: iso(d),
    completedAt: extra.status === "COMPLETED" ? iso(d) : undefined,
  });
});

const habitDates = (count: number, gap = 1) => {
  const dates: string[] = [];
  for (let i = 0; i < count; i++) dates.push(dayISO(daysAgo(i * gap)));
  return dates;
};

const mustDo: Task[] = ([
  { title: "Exercise 30 minutes", priority: "HIGH", completions: habitDates(12) },
  { title: "Read 30 minutes", priority: "MEDIUM", completions: habitDates(8) },
  { title: "Solve 2 LeetCode problems", priority: "HIGH", completions: habitDates(5) },
  { title: "Drink 3 litres of water", priority: "MEDIUM", completions: habitDates(20) },
  { title: "Meditate 10 minutes", priority: "LOW", completions: habitDates(15) },
  { title: "Journal", priority: "LOW", completions: habitDates(4) },
  { title: "No sugar", priority: "MEDIUM", completions: habitDates(3) },
  { title: "Walk 10,000 steps", priority: "HIGH", completions: habitDates(18) },
  { title: "Sleep by 11pm", priority: "MEDIUM", completions: habitDates(6) },
  { title: "Plan tomorrow", priority: "LOW", completions: habitDates(9) },
] satisfies TaskPartial[]).map((t) =>
  make({
    ...t,
    category: "MUST_DO_DAILY",
    status: t.completions?.includes(dayISO(new Date())) ? "COMPLETED" : "PENDING",
  }),
);

export const sampleTasks: Task[] = [...yearly, ...monthly, ...daily, ...mustDo];
