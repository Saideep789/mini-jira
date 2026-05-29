"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { formatDistanceToNow, format } from "date-fns";
import { ScrollText, RefreshCw, Filter } from "lucide-react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { getToken } from "@/lib/auth";
import { getWorkspaceActivities } from "@/lib/api";
import { useWorkspaceStore } from "@/store/use-workspace-store";
import type { Activity, ActivityAction } from "@/types/activity";

const ACTION_LABEL: Record<ActivityAction, string> = {
  "task.created":         "Created task",
  "task.updated":         "Updated task",
  "task.deleted":         "Deleted task",
  "task.moved":           "Moved task",
  "task.assigned":        "Assigned task",
  "comment.added":        "Added comment",
  "member.invited":       "Invited member",
  "member.joined":        "Member joined",
  "member.removed":       "Removed member",
  "workspace.created":    "Created workspace",
  "workspace.updated":    "Updated workspace",
};

const ACTION_BADGE: Record<string, string> = {
  "task.created":  "bg-green-500/10 text-green-400 border-green-500/20",
  "task.deleted":  "bg-red-500/10 text-red-400 border-red-500/20",
  "task.moved":    "bg-blue-500/10 text-blue-400 border-blue-500/20",
  "comment.added": "bg-violet-500/10 text-violet-400 border-violet-500/20",
  "member.invited":"bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
};

const ACTIONS_LIST = ["", ...Object.keys(ACTION_LABEL)] as const;

export default function AuditLogsPage() {
  const router = useRouter();
  const { activeWorkspace } = useWorkspaceStore();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [userFilter, setUserFilter] = useState("");
  const [limit, setLimit] = useState(50);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getWorkspaceActivities(limit);
      setActivities(data);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    if (!getToken()) { router.push("/login"); return; }
    load();
  }, [router, load]);

  const filtered = activities.filter((a) => {
    if (filter && a.action !== filter) return false;
    if (userFilter && !a.userName.toLowerCase().includes(userFilter.toLowerCase())) return false;
    return true;
  });

  return (
    <DashboardLayout>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold flex items-center gap-3">
            <ScrollText size={32} />
            Audit Logs
          </h1>
          <p className="text-muted-foreground mt-2">
            All activity in {activeWorkspace?.name || "this workspace"}
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border bg-card hover:bg-accent transition text-sm"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="bg-card border border-border rounded-xl px-3 py-2 text-sm outline-none appearance-none pr-8 min-w-40"
          >
            <option value="">All actions</option>
            {Object.entries(ACTION_LABEL).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
          <Filter size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground" />
        </div>

        <input
          placeholder="Filter by user…"
          value={userFilter}
          onChange={(e) => setUserFilter(e.target.value)}
          className="bg-card border border-border rounded-xl px-3 py-2 text-sm outline-none focus:border-primary/40 transition w-44"
        />

        <select
          value={limit}
          onChange={(e) => setLimit(Number(e.target.value))}
          className="bg-card border border-border rounded-xl px-3 py-2 text-sm outline-none"
        >
          {[25, 50, 100, 200].map((n) => <option key={n} value={n}>Last {n}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="grid grid-cols-[1fr_auto_auto_auto] text-xs text-muted-foreground font-medium px-5 py-3 border-b border-border bg-accent/30">
          <span>Action</span>
          <span className="hidden md:block">User</span>
          <span className="hidden lg:block w-32 text-right">Details</span>
          <span className="text-right">Time</span>
        </div>

        {loading ? (
          <div className="space-y-0">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-14 border-b border-border animate-pulse px-5 flex items-center gap-4">
                <div className="h-4 bg-accent rounded w-1/3" />
                <div className="h-4 bg-accent rounded w-20 ml-auto" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-muted-foreground">
            <ScrollText size={28} className="mx-auto mb-2 opacity-30" />
            <p className="text-sm">No activity logs found</p>
          </div>
        ) : (
          filtered.map((a) => (
            <div
              key={a._id}
              className="grid grid-cols-[1fr_auto_auto_auto] items-center px-5 py-3.5 border-b border-border/50 hover:bg-accent/30 transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className={`hidden sm:inline-block text-[10px] px-2 py-0.5 rounded-full border font-medium capitalize whitespace-nowrap ${ACTION_BADGE[a.action] || "bg-accent border-border text-muted-foreground"}`}>
                  {ACTION_LABEL[a.action as ActivityAction] || a.action}
                </span>
                <span className="sm:hidden text-sm">{ACTION_LABEL[a.action as ActivityAction] || a.action}</span>
                {(a.meta?.title || a.meta?.from) && (
                  <span className="text-xs text-muted-foreground truncate hidden lg:block max-w-xs">
                    {a.meta.title
                      ? `"${a.meta.title}"`
                      : `${a.meta.from} → ${a.meta.to}`}
                  </span>
                )}
              </div>
              <span className="hidden md:block text-sm text-muted-foreground px-4 whitespace-nowrap">{a.userName}</span>
              <span className="hidden lg:block w-32 text-right text-xs text-muted-foreground/60">
                {format(new Date(a.createdAt), "MMM d, HH:mm")}
              </span>
              <span className="text-xs text-muted-foreground text-right pl-4 whitespace-nowrap">
                {formatDistanceToNow(new Date(a.createdAt), { addSuffix: true })}
              </span>
            </div>
          ))
        )}
      </div>

      {!loading && (
        <p className="text-xs text-muted-foreground mt-3 text-right">
          Showing {filtered.length} of {activities.length} events
        </p>
      )}
    </DashboardLayout>
  );
}
