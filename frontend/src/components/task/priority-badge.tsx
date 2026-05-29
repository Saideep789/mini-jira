import type { TaskPriority } from "@/types/task";

const CONFIG: Record<string, { label: string; classes: string; dot: string }> = {
  low:    { label: "Low",    classes: "bg-sky-500/10    text-sky-400    border-sky-500/20",    dot: "bg-sky-400" },
  medium: { label: "Medium", classes: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20", dot: "bg-yellow-400" },
  high:   { label: "High",   classes: "bg-orange-500/10 text-orange-400 border-orange-500/20", dot: "bg-orange-400" },
  urgent: { label: "Urgent", classes: "bg-red-500/10    text-red-400    border-red-500/20",    dot: "bg-red-500 animate-pulse" },
};

export default function PriorityBadge({ priority }: { priority: TaskPriority | string }) {
  const cfg = CONFIG[priority] ?? CONFIG.medium;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium ${cfg.classes}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}
