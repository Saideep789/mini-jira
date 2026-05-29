import { ClipboardList } from "lucide-react";

export default function EmptyState({
  title = "No tasks yet",
  description = "Create your first task to get started on the board.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/50 text-center animate-in fade-in zoom-in-95 duration-500">
      <div className="w-16 h-16 rounded-2xl bg-zinc-800 flex items-center justify-center mb-4">
        <ClipboardList
          size={32}
          className="text-zinc-500"
        />
      </div>

      <h3 className="text-xl font-semibold text-zinc-200">
        {title}
      </h3>

      <p className="text-zinc-500 mt-2 max-w-sm">
        {description}
      </p>
    </div>
  );
}
