"use client";

import { useEffect, useState } from "react";

import Link from "next/link";

import { format } from "date-fns";

import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import PriorityBadge from "@/components/task/priority-badge";

import TaskAvatar from "@/components/task/task-avatar";

import TaskForm, {
  taskFormToPayload,
} from "@/components/task/task-form";

import {
  deleteTask,
  updateTask,
} from "@/lib/api";

import {
  Task,
  TaskPriority,
  TaskStatus,
} from "@/types/task";

interface TaskModalProps {
  open: boolean;
  onClose: () => void;
  task: Task | null;
  onUpdated: (task: Task) => void;
  onDeleted: (taskId: string) => void;
}

function formatDueDate(dueDate?: string) {
  if (!dueDate) return "No due date";

  try {
    return format(new Date(dueDate), "MMM d, yyyy");
  } catch {
    return dueDate;
  }
}

function toDateInputValue(dueDate?: string) {
  if (!dueDate) return "";

  try {
    return new Date(dueDate)
      .toISOString()
      .split("T")[0];
  } catch {
    return "";
  }
}

export default function TaskModal({
  open,
  onClose,
  task,
  onUpdated,
  onDeleted,
}: TaskModalProps) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] =
    useState("");
  const [status, setStatus] =
    useState<TaskStatus>("todo");
  const [priority, setPriority] =
    useState<TaskPriority>("medium");
  const [dueDate, setDueDate] = useState("");
  const [assigneeName, setAssigneeName] =
    useState("");

  useEffect(() => {
    if (!task) return;

    setTitle(task.title);
    setDescription(task.description || "");
    setStatus(task.status);
    setPriority(task.priority || "medium");
    setDueDate(toDateInputValue(task.dueDate));
    setAssigneeName(task.assigneeName || "");
    setEditing(false);
  }, [task]);

  const handleUpdate = async () => {
    if (!task) return;

    setSaving(true);

    try {
      const updated = await updateTask(
        task._id,
        taskFormToPayload({
          title,
          description,
          status,
          priority,
          dueDate,
          assigneeName,
        })
      );

      onUpdated(updated);
      setEditing(false);
      toast.success("Task updated");
    } catch {
      toast.error("Failed to update task");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!task) return;

    if (
      !confirm(
        "Delete this task permanently?"
      )
    ) {
      return;
    }

    setSaving(true);

    try {
      await deleteTask(task._id);
      onDeleted(task._id);
      onClose();
      toast.success("Task deleted");
    } catch {
      toast.error("Failed to delete task");
    } finally {
      setSaving(false);
    }
  };

  if (!task) return null;

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <DialogContent className="bg-zinc-900 border border-zinc-800 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl md:text-3xl pr-8">
            {editing ? "Edit task" : task.title}
          </DialogTitle>
        </DialogHeader>

        {editing ? (
          <div className="space-y-6 mt-2">
            <TaskForm
              title={title}
              description={description}
              status={status}
              priority={priority}
              dueDate={dueDate}
              assigneeName={assigneeName}
              onTitleChange={setTitle}
              onDescriptionChange={setDescription}
              onStatusChange={setStatus}
              onPriorityChange={setPriority}
              onDueDateChange={setDueDate}
              onAssigneeNameChange={setAssigneeName}
              showStatus
            />

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={handleUpdate}
                className="bg-white text-black px-5 py-3 rounded-xl font-semibold hover:opacity-90 transition disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save changes"}
              </button>

              <button
                type="button"
                onClick={() => setEditing(false)}
                className="border border-zinc-700 px-5 py-3 rounded-xl hover:bg-zinc-800 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6 mt-2">
            <div>
              <h3 className="text-zinc-400 mb-2 text-sm">
                Description
              </h3>
              <p className="text-zinc-200 leading-7">
                {task.description ||
                  "No description provided."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div>
                <p className="text-zinc-500 text-xs mb-1">
                  Status
                </p>
                <span className="text-green-400 capitalize text-sm">
                  {task.status}
                </span>
              </div>

              <div>
                <p className="text-zinc-500 text-xs mb-1">
                  Priority
                </p>
                <PriorityBadge
                  priority={
                    task.priority || "medium"
                  }
                />
              </div>

              <div>
                <p className="text-zinc-500 text-xs mb-1">
                  Due date
                </p>
                <p className="text-sm">
                  {formatDueDate(task.dueDate)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <TaskAvatar
                name={task.assigneeName}
                size="lg"
              />
              <div>
                <p className="text-zinc-500 text-xs">
                  Assignee
                </p>
                <p className="font-medium">
                  {task.assigneeName ||
                    "Unassigned"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="bg-white text-black px-5 py-3 rounded-xl font-semibold hover:opacity-90 transition"
              >
                Edit task
              </button>

              <Link
                href={`/tasks/${task._id}`}
                onClick={onClose}
                className="border border-zinc-700 px-5 py-3 rounded-xl hover:bg-zinc-800 transition inline-flex items-center"
              >
                View details
              </Link>

              <button
                type="button"
                disabled={saving}
                onClick={handleDelete}
                className="border border-red-500/50 text-red-400 px-5 py-3 rounded-xl hover:bg-red-500/10 transition disabled:opacity-50"
              >
                Delete
              </button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
