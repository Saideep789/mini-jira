"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell,
  ResponsiveContainer, Legend, LineChart, Line, CartesianGrid,
} from "recharts";
import { format, subDays } from "date-fns";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { getToken } from "@/lib/auth";
import { getTasks } from "@/lib/api";
import { useWorkspaceStore } from "@/store/use-workspace-store";
import type { Task } from "@/types/task";
import { BarChart2 } from "lucide-react";

const PRIORITY_COLORS: Record<string, string> = {
  low: "#22d3ee", medium: "#facc15", high: "#fb923c", urgent: "#f87171",
};
const STATUS_COLORS: Record<string, string> = {
  todo: "#6366f1", "in-progress": "#f59e0b", review: "#8b5cf6", done: "#22c55e",
};

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-card border border-border rounded-2xl p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-3xl font-bold mt-1">{value}</p>
      {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
    </div>
  );
}

export default function AnalyticsPage() {
  const router = useRouter();
  const { activeWorkspace } = useWorkspaceStore();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getTasks();
      setTasks(data);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!getToken()) { router.push("/login"); return; }
    fetchTasks();
  }, [router, fetchTasks]);

  // ── Derived stats ──────────────────────────────────────────────────────
  const total      = tasks.length;
  const done       = tasks.filter((t) => t.status === "done").length;
  const overdue    = tasks.filter((t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== "done").length;
  const urgent     = tasks.filter((t) => t.priority === "urgent").length;
  const completion = total > 0 ? Math.round((done / total) * 100) : 0;

  const byStatus = ["todo", "in-progress", "review", "done"].map((s) => ({
    name: s === "in-progress" ? "In Progress" : s.charAt(0).toUpperCase() + s.slice(1),
    value: tasks.filter((t) => t.status === s).length,
    color: STATUS_COLORS[s],
  }));

  const byPriority = ["low", "medium", "high", "urgent"].map((p) => ({
    name: p.charAt(0).toUpperCase() + p.slice(1),
    value: tasks.filter((t) => t.priority === p).length,
    color: PRIORITY_COLORS[p],
  }));

  // Tasks created in last 7 days
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(new Date(), 6 - i);
    const dateStr = format(d, "yyyy-MM-dd");
    return {
      day: format(d, "MMM d"),
      tasks: tasks.filter((t) => t.createdAt?.startsWith(dateStr)).length,
    };
  });

  if (loading) {
    return (
      <DashboardLayout>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-card border border-border rounded-2xl animate-pulse" />
          ))}
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-4xl font-bold flex items-center gap-3">
          <BarChart2 size={32} />
          Analytics
        </h1>
        <p className="text-muted-foreground mt-2">
          {activeWorkspace?.name || "Workspace"} — task insights
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total tasks" value={total} />
        <StatCard label="Completed" value={done} sub={`${completion}% complete`} />
        <StatCard label="Overdue" value={overdue} sub="past due date" />
        <StatCard label="Urgent" value={urgent} sub="urgent priority" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* By status */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <h2 className="font-semibold mb-5">Tasks by status</h2>
          {total === 0 ? (
            <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">No data</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={byStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                  {byStatus.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* By priority */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <h2 className="font-semibold mb-5">Tasks by priority</h2>
          {total === 0 ? (
            <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">No data</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={byPriority} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {byPriority.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* 7-day trend */}
      <div className="bg-card border border-border rounded-2xl p-6">
        <h2 className="font-semibold mb-5">Tasks created — last 7 days</h2>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={last7} margin={{ top: 0, right: 16, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="day" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
            <Tooltip />
            <Line type="monotone" dataKey="tasks" stroke="#6366f1" strokeWidth={2} dot={{ fill: "#6366f1", r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </DashboardLayout>
  );
}
