export type TaskCategory =
  | "YEARLY"
  | "MONTHLY"
  | "WEEKLY"
  | "DAILY"
  | "MUST_DO_DAILY";
export type TaskStatus = "PENDING" | "COMPLETED";
export type TaskPriority = "HIGH" | "MEDIUM" | "LOW";

export interface Task {
  id: string;
  title: string;
  description?: string;
  category: TaskCategory;
  status: TaskStatus;
  priority: TaskPriority;
  year: number;
  month?: number; // 1-12
  /** ISO week start date (yyyy-MM-dd of the Monday) for WEEKLY tasks */
  weekStart?: string;
  /** Optional parent task ID — yearly→monthly, monthly→weekly */
  parentId?: string;
  dueDate?: string; // ISO date
  createdAt: string;
  completedAt?: string;
  /** ISO dates (YYYY-MM-DD) on which a MUST_DO_DAILY habit was completed */
  completions?: string[];
}


export interface FilterState {
  status: TaskStatus | "ALL";
  priority: TaskPriority | "ALL";
  category: TaskCategory | "ALL";
  dateRange: { from?: string; to?: string };
}

export const CATEGORY_LABEL: Record<TaskCategory, string> = {
  YEARLY: "Yearly",
  MONTHLY: "Monthly",
  WEEKLY: "Weekly",
  DAILY: "Daily",
  MUST_DO_DAILY: "Must-Do Daily",
};

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
