"use client";

import { CreateTaskInput } from "@/lib/api";
import { TaskPriority, TaskStatus, TASK_PRIORITIES, TASK_STATUSES } from "@/types/task";

interface TaskFormProps {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  assigneeName: string;
  onTitleChange: (v: string) => void;
  onDescriptionChange: (v: string) => void;
  onStatusChange: (v: TaskStatus) => void;
  onPriorityChange: (v: TaskPriority) => void;
  onDueDateChange: (v: string) => void;
  onAssigneeNameChange: (v: string) => void;
  showStatus?: boolean;
}

const STATUS_LABELS: Record<TaskStatus, string> = {
  todo:          "Todo",
  "in-progress": "In Progress",
  review:        "Review",
  done:          "Done",
};

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low:    "🟢 Low",
  medium: "🟡 Medium",
  high:   "🟠 High",
  urgent: "🔴 Urgent",
};

export default function TaskForm({
  title, description, status, priority, dueDate, assigneeName,
  onTitleChange, onDescriptionChange, onStatusChange, onPriorityChange,
  onDueDateChange, onAssigneeNameChange,
  showStatus = false,
}: TaskFormProps) {
  return (
    <div className="space-y-4">
      <input
        placeholder="Task title *"
        value={title}
        onChange={(e) => onTitleChange(e.target.value)}
        className="w-full bg-accent border border-border rounded-xl px-4 py-3 outline-none focus:border-primary/40 transition text-sm"
      />
      <textarea
        placeholder="Description (optional)"
        value={description}
        rows={3}
        onChange={(e) => onDescriptionChange(e.target.value)}
        className="w-full bg-accent border border-border rounded-xl px-4 py-3 outline-none focus:border-primary/40 transition text-sm resize-none"
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-muted-foreground block mb-1.5">Priority</label>
          <select
            value={priority}
            onChange={(e) => onPriorityChange(e.target.value as TaskPriority)}
            className="w-full bg-accent border border-border rounded-xl px-3 py-2.5 text-sm outline-none"
          >
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>
            ))}
          </select>
        </div>

        {showStatus && (
          <div>
            <label className="text-xs text-muted-foreground block mb-1.5">Status</label>
            <select
              value={status}
              onChange={(e) => onStatusChange(e.target.value as TaskStatus)}
              className="w-full bg-accent border border-border rounded-xl px-3 py-2.5 text-sm outline-none"
            >
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>{STATUS_LABELS[s]}</option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="text-xs text-muted-foreground block mb-1.5">Due date</label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => onDueDateChange(e.target.value)}
            className="w-full bg-accent border border-border rounded-xl px-3 py-2.5 text-sm outline-none focus:border-primary/40 transition"
          />
        </div>

        <div>
          <label className="text-xs text-muted-foreground block mb-1.5">Assignee</label>
          <input
            placeholder="Name or email"
            value={assigneeName}
            onChange={(e) => onAssigneeNameChange(e.target.value)}
            className="w-full bg-accent border border-border rounded-xl px-3 py-2.5 text-sm outline-none focus:border-primary/40 transition"
          />
        </div>
      </div>
    </div>
  );
}

export function taskFormToPayload(fields: {
  title: string; description: string; status: TaskStatus;
  priority: TaskPriority; dueDate: string; assigneeName: string;
}): CreateTaskInput {
  return {
    title:        fields.title,
    description:  fields.description || undefined,
    status:       fields.status,
    priority:     fields.priority,
    dueDate:      fields.dueDate || undefined,
    assigneeName: fields.assigneeName || undefined,
  };
}
