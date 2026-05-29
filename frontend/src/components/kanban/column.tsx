"use client";

import { useDroppable } from "@dnd-kit/core";
import TaskCard from "@/components/kanban/task-card";
import { Task, TaskStatus } from "@/types/task";
import { cn } from "@/lib/utils";

const COLUMN_ACCENT: Record<string, string> = {
  "todo":        "border-zinc-700/50",
  "in-progress": "border-yellow-500/30",
  "review":      "border-violet-500/30",
  "done":        "border-green-500/30",
};

const COLUMN_HEADER: Record<string, string> = {
  "todo":        "text-zinc-300",
  "in-progress": "text-yellow-400",
  "review":      "text-violet-400",
  "done":        "text-green-400",
};

interface ColumnProps {
  id: TaskStatus;
  title: string;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  isUpdating?: boolean;
}

export default function Column({ id, title, tasks, onTaskClick, isUpdating = false }: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "bg-card rounded-2xl p-4 border flex flex-col min-h-[320px] transition-all",
        isOver
          ? "border-primary/50 ring-1 ring-primary/20 bg-accent/30"
          : COLUMN_ACCENT[id] || "border-border",
        isUpdating && "opacity-80"
      )}
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className={cn("font-semibold", COLUMN_HEADER[id] || "")}>
          {title}
        </h2>
        <span className="text-xs text-muted-foreground bg-accent px-2 py-0.5 rounded-full border border-border">
          {tasks.length}
        </span>
      </div>

      <div className="space-y-3 flex-1">
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 rounded-xl border border-dashed border-border/50 text-center">
            <p className="text-muted-foreground text-xs">Drop tasks here</p>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard key={task._id} task={task} onClick={() => onTaskClick(task)} />
          ))
        )}
      </div>
    </div>
  );
}
