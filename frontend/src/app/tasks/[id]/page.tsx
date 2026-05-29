"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import { toast } from "sonner";
import { ArrowLeft, Clock } from "lucide-react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import PriorityBadge from "@/components/task/priority-badge";
import TaskAvatar from "@/components/task/task-avatar";
import TaskForm, { taskFormToPayload } from "@/components/task/task-form";
import CommentPanel from "@/components/comments/comment-panel";
import ActivityFeed from "@/components/activity/activity-feed";
import { getToken } from "@/lib/auth";
import { deleteTask, getTask, getTaskActivities, updateTask } from "@/lib/api";
import type { Task, TaskPriority, TaskStatus } from "@/types/task";
import type { Activity } from "@/types/activity";

function toDateInputValue(dueDate?: string) {
  if (!dueDate) return "";
  try { return new Date(dueDate).toISOString().split("T")[0]; }
  catch { return ""; }
}

const STATUS_COLORS: Record<string, string> = {
  todo: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
  "in-progress": "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  review: "bg-violet-500/10 text-violet-400 border-violet-500/20",
  done: "bg-green-500/10 text-green-400 border-green-500/20",
};

export default function TaskDetailPage() {
  const params   = useParams();
  const router   = useRouter();
  const taskId   = params.id as string;

  const [loading, setLoading]   = useState(true);
  const [task, setTask]         = useState<Task | null>(null);
  const [editing, setEditing]   = useState(false);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [activityLoading, setActivityLoading] = useState(false);

  const [title, setTitle]         = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus]       = useState<TaskStatus>("todo");
  const [priority, setPriority]   = useState<TaskPriority>("medium");
  const [dueDate, setDueDate]     = useState("");
  const [assigneeName, setAssigneeName] = useState("");

  const loadActivities = useCallback(async () => {
    setActivityLoading(true);
    try {
      const data = await getTaskActivities(taskId);
      setActivities(data);
    } catch { /* silent */ }
    finally { setActivityLoading(false); }
  }, [taskId]);

  useEffect(() => {
    if (!getToken()) { router.push("/login"); return; }

    getTask(taskId)
      .then((data) => {
        setTask(data);
        setTitle(data.title);
        setDescription(data.description || "");
        setStatus(data.status as TaskStatus);
        setPriority(data.priority as TaskPriority || "medium");
        setDueDate(toDateInputValue(data.dueDate));
        setAssigneeName(data.assigneeName || "");
      })
      .catch(() => { toast.error("Task not found"); router.push("/dashboard"); })
      .finally(() => setLoading(false));

    loadActivities();
  }, [taskId, router, loadActivities]);

  const handleSave = async () => {
    try {
      const updated = await updateTask(
        taskId,
        taskFormToPayload({ title, description, status, priority, dueDate, assigneeName }),
      );
      setTask(updated);
      setEditing(false);
      toast.success("Task saved");
      loadActivities();
    } catch { toast.error("Failed to save task"); }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this task?")) return;
    try {
      await deleteTask(taskId);
      toast.success("Task deleted");
      router.push("/dashboard");
    } catch { toast.error("Failed to delete task"); }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="h-8 w-48 bg-accent rounded animate-pulse mb-6" />
        <div className="h-64 bg-card rounded-2xl border border-border animate-pulse" />
      </DashboardLayout>
    );
  }
  if (!task) return null;

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "done";

  return (
    <DashboardLayout>
      <Link href="/dashboard" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition mb-6 text-sm">
        <ArrowLeft size={15} />
        Back to dashboard
      </Link>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main panel */}
        <div className="xl:col-span-2 space-y-6">
          <div className="bg-card rounded-2xl border border-border p-6 md:p-8 animate-in fade-in duration-300">
            {editing ? (
              <>
                <h1 className="text-2xl font-bold mb-6">Edit task</h1>
                <TaskForm
                  title={title} description={description} status={status}
                  priority={priority} dueDate={dueDate} assigneeName={assigneeName}
                  onTitleChange={setTitle} onDescriptionChange={setDescription}
                  onStatusChange={setStatus} onPriorityChange={setPriority}
                  onDueDateChange={setDueDate} onAssigneeNameChange={setAssigneeName}
                  showStatus
                />
                <div className="flex gap-3 mt-6">
                  <button type="button" onClick={handleSave}
                    className="bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-semibold hover:opacity-90 transition">
                    Save changes
                  </button>
                  <button type="button" onClick={() => setEditing(false)}
                    className="border border-border px-5 py-2.5 rounded-xl hover:bg-accent transition">
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                  <div className="flex-1 min-w-0">
                    <h1 className="text-3xl font-bold break-words">{task.title}</h1>
                    {isOverdue && (
                      <p className="flex items-center gap-1.5 text-red-400 text-sm mt-2">
                        <Clock size={14} /> Overdue
                      </p>
                    )}
                  </div>
                  <PriorityBadge priority={task.priority || "medium"} />
                </div>

                <p className="text-muted-foreground leading-relaxed">
                  {task.description || <span className="italic">No description.</span>}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
                  <div className="bg-accent rounded-xl p-4 border border-border">
                    <p className="text-xs text-muted-foreground mb-1">Status</p>
                    <span className={`text-xs px-2 py-1 rounded-full border font-medium ${STATUS_COLORS[task.status] || ""}`}>
                      {task.status}
                    </span>
                  </div>
                  <div className={`rounded-xl p-4 border ${isOverdue ? "bg-red-500/5 border-red-500/20" : "bg-accent border-border"}`}>
                    <p className="text-xs text-muted-foreground mb-1">Due date</p>
                    <p className={`text-sm ${isOverdue ? "text-red-400 font-semibold" : ""}`}>
                      {task.dueDate ? format(new Date(task.dueDate), "MMM d, yyyy") : "None"}
                    </p>
                  </div>
                  <div className="bg-accent rounded-xl p-4 border border-border flex items-center gap-3">
                    <TaskAvatar name={task.assigneeName} />
                    <div>
                      <p className="text-xs text-muted-foreground mb-0.5">Assignee</p>
                      <p className="text-sm">{task.assigneeName || "Unassigned"}</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 mt-8">
                  <button type="button" onClick={() => setEditing(true)}
                    className="bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-semibold hover:opacity-90 transition">
                    Edit task
                  </button>
                  <button type="button" onClick={handleDelete}
                    className="border border-red-500/30 text-red-400 px-5 py-2.5 rounded-xl hover:bg-red-500/10 transition">
                    Delete
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Comments */}
          <div className="bg-card rounded-2xl border border-border p-6">
            <CommentPanel taskId={taskId} />
          </div>
        </div>

        {/* Activity sidebar */}
        <div className="bg-card rounded-2xl border border-border p-6 h-fit">
          <h2 className="font-semibold text-sm mb-4 text-muted-foreground uppercase tracking-wide">
            Activity
          </h2>
          <ActivityFeed activities={activities} loading={activityLoading} maxHeight="96" />
        </div>
      </div>
    </DashboardLayout>
  );
}
