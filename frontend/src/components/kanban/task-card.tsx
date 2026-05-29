"use client";

import { useDraggable } from "@dnd-kit/core";
import { format } from "date-fns";
import { Clock } from "lucide-react";
import { Task } from "@/types/task";
import PriorityBadge from "@/components/task/priority-badge";
import TaskAvatar from "@/components/task/task-avatar";
import { cn } from "@/lib/utils";

interface TaskCardProps {
  task: Task;
  onClick: () => void;
}

export default function TaskCard({ task, onClick }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: task._id });

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  const isOverdue =
    task.dueDate &&
    new Date(task.dueDate) < new Date() &&
    task.status !== "done";

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={cn(
        "bg-background border border-border rounded-xl p-4 cursor-grab active:cursor-grabbing transition-all",
        isDragging ? "opacity-40 shadow-2xl scale-95" : "hover:border-primary/40 hover:shadow-md"
      )}
      onClick={onClick}
    >
      <p className="text-sm font-medium leading-snug mb-3 line-clamp-2">{task.title}</p>

      <div className="flex items-center justify-between gap-2">
        <PriorityBadge priority={task.priority || "medium"} />

        <div className="flex items-center gap-2 shrink-0">
          {task.dueDate && (
            <span className={cn(
              "flex items-center gap-1 text-[11px]",
              isOverdue ? "text-red-400 font-medium" : "text-muted-foreground"
            )}>
              {isOverdue && <Clock size={10} />}
              {format(new Date(task.dueDate), "MMM d")}
            </span>
          )}
          <TaskAvatar name={task.assigneeName} size="sm" />
        </div>
      </div>

      {task.tags && task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2.5">
          {task.tags.slice(0, 2).map((tag) => (
            <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded-md bg-accent border border-border text-muted-foreground">
              #{tag}
            </span>
          ))}
          {task.tags.length > 2 && (
            <span className="text-[10px] text-muted-foreground">+{task.tags.length - 2}</span>
          )}
        </div>
      )}
    </div>
  );
}
