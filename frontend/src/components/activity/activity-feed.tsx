"use client";

import { formatDistanceToNow } from "date-fns";
import type { Activity } from "@/types/activity";
import { Clock } from "lucide-react";

const ACTION_LABELS: Record<string, string> = {
  "task.created":             "created task",
  "task.updated":             "updated task",
  "task.deleted":             "deleted task",
  "task.moved":               "moved task",
  "task.assigned":            "assigned task",
  "comment.added":            "commented on",
  "member.invited":           "invited a member",
  "member.joined":            "joined workspace",
  "member.removed":           "removed a member",
  "workspace.created":        "created workspace",
  "workspace.updated":        "updated workspace",
};

const ACTION_COLORS: Record<string, string> = {
  "task.created":   "bg-green-500",
  "task.deleted":   "bg-red-500",
  "task.moved":     "bg-blue-500",
  "comment.added":  "bg-violet-500",
  "member.invited": "bg-yellow-500",
  "member.joined":  "bg-emerald-500",
  "workspace.created": "bg-orange-500",
};

function ActivityItem({ activity }: { activity: Activity }) {
  const label = ACTION_LABELS[activity.action] || activity.action;
  const color = ACTION_COLORS[activity.action] || "bg-zinc-500";
  const meta  = activity.meta;

  let detail = "";
  if (activity.action === "task.moved") {
    detail = `from "${meta.from}" → "${meta.to}"`;
  } else if (meta.title) {
    detail = `"${meta.title}"`;
  } else if (meta.preview) {
    detail = `"${meta.preview}"`;
  }

  return (
    <div className="flex gap-3 group">
      <div className="flex flex-col items-center">
        <div className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${color}`} />
        <div className="w-px flex-1 bg-border mt-1" />
      </div>
      <div className="pb-4 flex-1 min-w-0">
        <p className="text-sm leading-relaxed">
          <span className="font-semibold">{activity.userName}</span>{" "}
          <span className="text-muted-foreground">{label}</span>
          {detail && <span className="text-foreground"> {detail}</span>}
        </p>
        <p className="text-[11px] text-muted-foreground/60 mt-0.5">
          {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
        </p>
      </div>
    </div>
  );
}

interface ActivityFeedProps {
  activities: Activity[];
  loading?: boolean;
  maxHeight?: string;
}

export default function ActivityFeed({ activities, loading, maxHeight = "60" }: ActivityFeedProps) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-accent mt-1.5 shrink-0 animate-pulse" />
            <div className="flex-1 space-y-1">
              <div className="h-4 bg-accent rounded w-3/4 animate-pulse" />
              <div className="h-3 bg-accent rounded w-1/3 animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="flex flex-col items-center py-8 text-center">
        <Clock size={24} className="text-muted-foreground/40 mb-2" />
        <p className="text-sm text-muted-foreground">No activity yet</p>
      </div>
    );
  }

  return (
    <div className={`overflow-y-auto max-h-${maxHeight}`}>
      {activities.map((a) => (
        <ActivityItem key={a._id} activity={a} />
      ))}
    </div>
  );
}
