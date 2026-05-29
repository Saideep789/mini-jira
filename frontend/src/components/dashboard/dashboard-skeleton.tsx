import DashboardLayout from "@/components/layout/dashboard-layout";

import KanbanBoard from "@/components/kanban/kanban-board";

export default function DashboardSkeleton() {
  return (
    <DashboardLayout
      searchQuery=""
      onSearchChange={() => {}}
    >
      <div className="h-10 w-72 bg-zinc-800 rounded-lg animate-pulse mb-2" />
      <div className="h-5 w-96 bg-zinc-900 rounded animate-pulse mb-8" />

      <div className="h-48 bg-zinc-900 rounded-2xl border border-zinc-800 animate-pulse mb-8" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-28 bg-zinc-900 rounded-2xl border border-zinc-800 animate-pulse"
          />
        ))}
      </div>

      <KanbanBoard
        tasks={[]}
        onTasksChange={() => {}}
        isLoading
      />
    </DashboardLayout>
  );
}
