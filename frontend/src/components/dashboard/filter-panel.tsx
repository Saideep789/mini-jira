"use client";

import { Filter, X } from "lucide-react";
import { useState } from "react";

export interface TaskFilters {
  priority: string;
  status: string;
  assigneeName: string;
  overdue: boolean;
  dueBefore: string;
}

const EMPTY: TaskFilters = {
  priority: "", status: "", assigneeName: "", overdue: false, dueBefore: "",
};

interface FilterPanelProps {
  filters: TaskFilters;
  onChange: (filters: TaskFilters) => void;
}

const PRIORITIES = ["", "low", "medium", "high", "urgent"];
const STATUSES   = ["", "todo", "in-progress", "review", "done"];

const PRIORITY_LABELS: Record<string, string> = {
  "": "All priorities", low: "🟢 Low", medium: "🟡 Medium",
  high: "🟠 High", urgent: "🔴 Urgent",
};
const STATUS_LABELS: Record<string, string> = {
  "": "All statuses", todo: "Todo", "in-progress": "In Progress",
  review: "Review", done: "Done",
};

export default function FilterPanel({ filters, onChange }: FilterPanelProps) {
  const [open, setOpen] = useState(false);

  const activeCount = [
    filters.priority, filters.status, filters.assigneeName,
    filters.overdue ? "1" : "", filters.dueBefore,
  ].filter(Boolean).length;

  const clearAll = () => onChange(EMPTY);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm transition ${
          activeCount > 0
            ? "border-primary/50 bg-primary/10 text-primary"
            : "border-border bg-accent hover:bg-accent/80 text-muted-foreground hover:text-foreground"
        }`}
      >
        <Filter size={14} />
        Filters
        {activeCount > 0 && (
          <span className="w-4 h-4 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
            {activeCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-11 z-20 w-72 bg-card border border-border rounded-2xl shadow-xl p-5 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-sm">Filters</p>
              {activeCount > 0 && (
                <button type="button" onClick={clearAll} className="text-xs text-muted-foreground hover:text-foreground transition flex items-center gap-1">
                  <X size={12} /> Clear all
                </button>
              )}
            </div>

            {/* Priority */}
            <div>
              <label className="text-xs text-muted-foreground mb-1.5 block">Priority</label>
              <div className="grid grid-cols-2 gap-1.5">
                {PRIORITIES.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => onChange({ ...filters, priority: p })}
                    className={`px-3 py-1.5 rounded-lg text-xs border transition ${
                      filters.priority === p
                        ? "border-primary/50 bg-primary/10 text-primary font-semibold"
                        : "border-border hover:bg-accent"
                    }`}
                  >
                    {PRIORITY_LABELS[p]}
                  </button>
                ))}
              </div>
            </div>

            {/* Status */}
            <div>
              <label className="text-xs text-muted-foreground mb-1.5 block">Status</label>
              <div className="grid grid-cols-2 gap-1.5">
                {STATUSES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => onChange({ ...filters, status: s })}
                    className={`px-3 py-1.5 rounded-lg text-xs border transition ${
                      filters.status === s
                        ? "border-primary/50 bg-primary/10 text-primary font-semibold"
                        : "border-border hover:bg-accent"
                    }`}
                  >
                    {STATUS_LABELS[s]}
                  </button>
                ))}
              </div>
            </div>

            {/* Assignee */}
            <div>
              <label className="text-xs text-muted-foreground mb-1.5 block">Assignee</label>
              <input
                placeholder="Filter by name…"
                value={filters.assigneeName}
                onChange={(e) => onChange({ ...filters, assigneeName: e.target.value })}
                className="w-full bg-accent border border-border rounded-xl px-3 py-2 text-sm outline-none focus:border-primary/40 transition"
              />
            </div>

            {/* Due date */}
            <div>
              <label className="text-xs text-muted-foreground mb-1.5 block">Due before</label>
              <input
                type="date"
                value={filters.dueBefore}
                onChange={(e) => onChange({ ...filters, dueBefore: e.target.value })}
                className="w-full bg-accent border border-border rounded-xl px-3 py-2 text-sm outline-none focus:border-primary/40 transition"
              />
            </div>

            {/* Overdue toggle */}
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm">Show overdue only</span>
              <div
                role="switch"
                aria-checked={filters.overdue}
                onClick={() => onChange({ ...filters, overdue: !filters.overdue })}
                className={`w-10 h-5 rounded-full transition relative cursor-pointer ${filters.overdue ? "bg-red-500" : "bg-accent border border-border"}`}
              >
                <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${filters.overdue ? "left-5" : "left-0.5"}`} />
              </div>
            </label>
          </div>
        </>
      )}
    </div>
  );
}
