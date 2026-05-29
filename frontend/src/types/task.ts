export type TaskStatus   = "todo" | "in-progress" | "review" | "done";
export type TaskPriority = "low" | "medium" | "high" | "urgent";

export interface Task {
  _id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  workspaceId?: string;
  userId?: string;
  dueDate?: string;
  assigneeName?: string;
  assigneeId?: string;
  tags?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export const TASK_STATUSES: TaskStatus[] = ["todo", "in-progress", "review", "done"];
export const TASK_PRIORITIES: TaskPriority[] = ["low", "medium", "high", "urgent"];

export const COLUMN_CONFIG: { id: TaskStatus; title: string }[] = [
  { id: "todo",        title: "Todo" },
  { id: "in-progress", title: "In Progress" },
  { id: "review",      title: "Review" },
  { id: "done",        title: "Done" },
];

export function isTaskStatus(value: unknown): value is TaskStatus {
  return typeof value === "string" && TASK_STATUSES.includes(value as TaskStatus);
}

export const PRIORITY_STYLES: Record<TaskPriority, string> = {
  low:    "bg-sky-500/20 text-sky-400",
  medium: "bg-yellow-500/20 text-yellow-400",
  high:   "bg-orange-500/20 text-orange-400",
  urgent: "bg-red-500/20 text-red-400",
};
