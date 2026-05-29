"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { format } from "date-fns";
import { Plus, Clock } from "lucide-react";

import DashboardLayout from "@/components/layout/dashboard-layout";
import KanbanBoard from "@/components/kanban/kanban-board";
import TaskForm, { taskFormToPayload } from "@/components/task/task-form";
import PriorityBadge from "@/components/task/priority-badge";
import TaskAvatar from "@/components/task/task-avatar";
import StatsCards from "@/components/dashboard/stats-cards";
import EmptyState from "@/components/dashboard/empty-state";
import FilterPanel, { type TaskFilters } from "@/components/dashboard/filter-panel";
import ActivityFeed from "@/components/activity/activity-feed";
import CreateWorkspaceModal from "@/components/workspace/create-workspace-modal";

import { getToken } from "@/lib/auth";
import { createTask, getTasks, getWorkspaceActivities } from "@/lib/api";
import { useWorkspaceStore } from "@/store/use-workspace-store";
import type { Task, TaskPriority } from "@/types/task";
import type { Activity } from "@/types/activity";

const EMPTY_FILTERS: TaskFilters = {
  priority: "", status: "", assigneeName: "", overdue: false, dueBefore: "",
};

export default function DashboardPage() {
  const router = useRouter();
  const activeWorkspace   = useWorkspaceStore((s) => s.activeWorkspace);
  const workspaceLoading  = useWorkspaceStore((s) => s.loading);

  const [tasks, setTasks]               = useState<Task[]>([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [searchQuery, setSearchQuery]   = useState("");
  const [filters, setFilters]           = useState<TaskFilters>(EMPTY_FILTERS);
  const [createWsOpen, setCreateWsOpen] = useState(false);
  const [showCreate, setShowCreate]     = useState(false);
  const [activities, setActivities]     = useState<Activity[]>([]);
  const [activityLoading, setActivityLoading] = useState(false);

  // Create-task fields
  const [title, setTitle]             = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority]       = useState<TaskPriority>("medium");
  const [dueDate, setDueDate]         = useState("");
  const [assigneeName, setAssigneeName] = useState("");

  // ── Build query string from filters ──────────────────────────────────────
  const buildQuery = useCallback((search: string, f: TaskFilters) => {
    const params = new URLSearchParams();
    if (search)      params.set("search", search);
    if (f.priority)  params.set("priority", f.priority);
    if (f.status)    params.set("status", f.status);
    if (f.assigneeName) params.set("assigneeName", f.assigneeName);
    if (f.dueBefore) params.set("dueBefore", f.dueBefore);
    if (f.overdue)   params.set("overdue", "true");
    return params.toString();
  }, []);

  const fetchTasks = useCallback(async (search = "", f = EMPTY_FILTERS) => {
    if (!activeWorkspace) { setTasks([]); return; }
    const qs = buildQuery(search, f);
    const data = await getTasks(qs ? `?${qs}` : undefined);
    setTasks(data);
  }, [activeWorkspace, buildQuery]);

  const fetchActivity = useCallback(async () => {
    if (!activeWorkspace) return;
    setActivityLoading(true);
    try {
      const data = await getWorkspaceActivities(20);
      setActivities(data);
    } catch { /* silent */ }
    finally { setActivityLoading(false); }
  }, [activeWorkspace]);

  useEffect(() => {
    if (!getToken()) { router.push("/login"); return; }
  }, [router]);

  useEffect(() => {
    if (workspaceLoading || !activeWorkspace) return;
    setTasksLoading(true);
    Promise.all([fetchTasks(), fetchActivity()])
      .catch(() => toast.error("Failed to load tasks"))
      .finally(() => setTasksLoading(false));
  }, [activeWorkspace, workspaceLoading, fetchTasks, fetchActivity]);

  // Debounced search + filter
  const searchDebounce = useRef<ReturnType<typeof setTimeout>>(null);
  useEffect(() => {
    if (workspaceLoading || !activeWorkspace) return;
    if (searchDebounce.current) clearTimeout(searchDebounce.current);
    searchDebounce.current = setTimeout(() => {
      fetchTasks(searchQuery, filters).catch(() => {});
    }, 300);
    return () => { if (searchDebounce.current) clearTimeout(searchDebounce.current); };
  }, [searchQuery, filters, activeWorkspace, workspaceLoading, fetchTasks]);

  const handleCreateTask = async () => {
    if (!title.trim()) { toast.error("Title is required"); return; }
    try {
      await createTask(taskFormToPayload({ title, description, status: "todo", priority, dueDate, assigneeName }));
      setTitle(""); setDescription(""); setPriority("medium"); setDueDate(""); setAssigneeName("");
      setShowCreate(false);
      await Promise.all([fetchTasks(searchQuery, filters), fetchActivity()]);
      toast.success("Task created");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Failed to create task"); }
  };

  if (workspaceLoading) {
    return (
      <DashboardLayout>
        <div className="space-y-4 animate-pulse">
          <div className="h-10 w-64 bg-accent rounded-lg" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <div key={i} className="h-24 bg-card border border-border rounded-2xl" />)}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!activeWorkspace) {
    return (
      <DashboardLayout>
        <EmptyState title="No workspace yet" description="Create one to start managing tasks." />
        <button type="button" onClick={() => setCreateWsOpen(true)}
          className="mt-5 bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-semibold">
          Create workspace
        </button>
        <CreateWorkspaceModal open={createWsOpen} onClose={() => setCreateWsOpen(false)} />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold">{activeWorkspace.name}</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {activeWorkspace.description || "Your workspace hub"}
          </p>
        </div>
        <div className="flex gap-2">
          <FilterPanel filters={filters} onChange={setFilters} />
          <button type="button" onClick={() => setShowCreate((s) => !s)}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-xl text-sm font-semibold hover:opacity-90 transition">
            <Plus size={16} />
            New task
          </button>
        </div>
      </div>

      <StatsCards tasks={tasks} />

      {/* Inline create form */}
      {showCreate && (
        <div className="mt-6 bg-card border border-border rounded-2xl p-6 animate-in fade-in slide-in-from-top-2 duration-200">
          <h2 className="text-lg font-semibold mb-5">Create new task</h2>
          <TaskForm
            title={title} description={description} status="todo" priority={priority}
            dueDate={dueDate} assigneeName={assigneeName}
            onTitleChange={setTitle} onDescriptionChange={setDescription}
            onStatusChange={() => {}} onPriorityChange={setPriority}
            onDueDateChange={setDueDate} onAssigneeNameChange={setAssigneeName}
          />
          <div className="flex gap-3 mt-5">
            <button type="button" onClick={handleCreateTask}
              className="bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-semibold hover:opacity-90 transition">
              Create task
            </button>
            <button type="button" onClick={() => setShowCreate(false)}
              className="border border-border px-5 py-2.5 rounded-xl hover:bg-accent transition">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Main content */}
      {tasksLoading ? (
        <div className="mt-6 py-12 text-center text-muted-foreground text-sm">Loading tasks…</div>
      ) : (
        <div className="mt-8 grid grid-cols-1 xl:grid-cols-4 gap-6">
          {/* Tasks + Kanban (3 cols) */}
          <div className="xl:col-span-3 space-y-8">
            {tasks.length === 0 ? (
              <EmptyState
                title={searchQuery || Object.values(filters).some(Boolean) ? "No matching tasks" : "No tasks yet"}
                description={searchQuery || Object.values(filters).some(Boolean)
  ? "Try different search terms or clear the filters."
  : 'Click "New task" to create your first task.'
}
              />
            ) : (
              <>
                {/* Task list */}
                <section>
                  <h2 className="text-lg font-semibold mb-3">
                    All tasks
                    <span className="text-muted-foreground font-normal text-sm ml-2">({tasks.length})</span>
                  </h2>
                  <div className="space-y-2">
                    {tasks.map((task) => {
                      const overdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "done";
                      return (
                        <Link key={task._id} href={`/tasks/${task._id}`}
                          className="flex items-center gap-4 bg-card border border-border rounded-2xl px-5 py-4 hover:border-primary/40 transition group">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="font-medium truncate">{task.title}</p>
                              {overdue && <Clock size={13} className="text-red-400 shrink-0" />}
                            </div>
                            {task.description && (
                              <p className="text-xs text-muted-foreground mt-0.5 truncate">{task.description}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <PriorityBadge priority={task.priority || "medium"} />
                            <TaskAvatar name={task.assigneeName} size="sm" />
                            {task.dueDate && (
                              <span className={`text-xs hidden md:block ${overdue ? "text-red-400 font-medium" : "text-muted-foreground"}`}>
                                {format(new Date(task.dueDate), "MMM d")}
                              </span>
                            )}
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </section>

                {/* Kanban */}
                <section>
                  <h2 className="text-lg font-semibold mb-1">Kanban board</h2>
                  <p className="text-xs text-muted-foreground mb-4">Drag tasks to update status</p>
                  <KanbanBoard tasks={tasks} onTasksChange={setTasks} />
                </section>
              </>
            )}
          </div>

          {/* Activity sidebar (1 col) */}
          <div className="hidden xl:block">
            <div className="bg-card border border-border rounded-2xl p-5 sticky top-20">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
                Recent activity
              </h2>
              <ActivityFeed activities={activities} loading={activityLoading} maxHeight="[500px]" />
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
