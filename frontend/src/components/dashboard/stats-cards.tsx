import type { Task } from "@/types/task";

export default function StatsCards({ tasks }: { tasks: Task[] }) {
  const total    = tasks.length;
  const todo     = tasks.filter((t) => t.status === "todo").length;
  const progress = tasks.filter((t) => t.status === "in-progress").length;
  const review   = tasks.filter((t) => t.status === "review").length;
  const done     = tasks.filter((t) => t.status === "done").length;
  const overdue  = tasks.filter(
    (t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== "done"
  ).length;
  const urgent = tasks.filter((t) => t.priority === "urgent").length;

  const cards = [
    { label: "Total",       value: total,    sub: "all tasks",        color: "from-zinc-600/20 to-zinc-600/5",    border: "border-zinc-700/30" },
    { label: "In Progress", value: progress, sub: `${review} in review`, color: "from-yellow-600/20 to-yellow-600/5", border: "border-yellow-700/30" },
    { label: "Done",        value: done,     sub: `${total ? Math.round((done/total)*100) : 0}% complete`, color: "from-green-600/20 to-green-600/5",  border: "border-green-700/30" },
    { label: "Overdue",     value: overdue,  sub: `${urgent} urgent`,  color: overdue > 0 ? "from-red-600/20 to-red-600/5" : "from-zinc-600/20 to-zinc-600/5", border: overdue > 0 ? "border-red-700/30" : "border-zinc-700/30" },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c) => (
        <div key={c.label} className={`bg-gradient-to-br ${c.color} border ${c.border} rounded-2xl p-5`}>
          <p className="text-sm text-muted-foreground">{c.label}</p>
          <p className="text-4xl font-bold mt-1">{c.value}</p>
          <p className="text-xs text-muted-foreground mt-1">{c.sub}</p>
        </div>
      ))}
    </div>
  );
}
