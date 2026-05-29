"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import Link from "next/link";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { getToken } from "@/lib/auth";
import { getTasks } from "@/lib/api";
import type { Task } from "@/types/task";
import { CalendarDays } from "lucide-react";

// FullCalendar must be dynamically imported (no SSR)
const FullCalendarComponent = dynamic(
  () => import("@/components/calendar/full-calendar-wrapper"),
  { ssr: false, loading: () => <div className="h-[500px] bg-accent/30 rounded-2xl animate-pulse" /> }
);

const PRIORITY_BG: Record<string, string> = {
  low: "#22d3ee", medium: "#facc15", high: "#fb923c", urgent: "#f87171",
};

export default function CalendarPage() {
  const router = useRouter();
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

  const events = tasks
    .filter((t) => t.dueDate)
    .map((t) => ({
      id: t._id,
      title: t.title,
      date: t.dueDate,
      backgroundColor: PRIORITY_BG[t.priority || "medium"],
      borderColor: "transparent",
      textColor: "#000",
      extendedProps: { taskId: t._id, status: t.status, priority: t.priority },
    }));

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-4xl font-bold flex items-center gap-3">
          <CalendarDays size={32} />
          Calendar
        </h1>
        <p className="text-muted-foreground mt-2">Tasks with due dates shown by deadline</p>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mb-5">
        {Object.entries(PRIORITY_BG).map(([p, color]) => (
          <div key={p} className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <span className="w-3 h-3 rounded-full" style={{ background: color }} />
            {p.charAt(0).toUpperCase() + p.slice(1)}
          </div>
        ))}
      </div>

      {loading ? (
        <div className="h-[500px] bg-card border border-border rounded-2xl animate-pulse" />
      ) : (
        <div className="bg-card border border-border rounded-2xl p-4">
          <FullCalendarComponent
            events={events}
            onEventClick={(taskId: string) => router.push(`/tasks/${taskId}`)}
          />
        </div>
      )}

      {tasks.filter((t) => !t.dueDate).length > 0 && (
        <p className="mt-4 text-sm text-muted-foreground">
          {tasks.filter((t) => !t.dueDate).length} task(s) without a due date are not shown.{" "}
          <Link href="/dashboard" className="underline">Open dashboard</Link> to add due dates.
        </p>
      )}
    </DashboardLayout>
  );
}
