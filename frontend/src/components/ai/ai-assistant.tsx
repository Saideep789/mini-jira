"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Sparkles, X, ChevronDown, Loader2 } from "lucide-react";
import {
  aiGenerateDescription,
  aiSuggestPriority,
  aiBreakIntoSubtasks,
  aiImproveTitle,
} from "@/lib/api";

type AiMode = "description" | "priority" | "subtasks" | "title";

const MODES: { id: AiMode; label: string; desc: string; placeholder: string }[] = [
  { id: "description", label: "Generate description",  desc: "Write a task description from the title",    placeholder: "e.g. Fix login bug on mobile" },
  { id: "priority",    label: "Suggest priority",      desc: "Recommend a priority level for the task",    placeholder: "e.g. Migrate database to PostgreSQL" },
  { id: "subtasks",    label: "Break into subtasks",   desc: "Split a complex task into smaller pieces",   placeholder: "e.g. Build user authentication" },
  { id: "title",       label: "Improve title",         desc: "Get clearer, more specific title alternatives", placeholder: "e.g. Fix bug" },
];

interface AiResult {
  description?: string;
  priority?: string;
  reason?: string;
  subtasks?: string[];
  suggestions?: string[];
}

export default function AiAssistant() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<AiMode>("description");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AiResult | null>(null);

  const currentMode = MODES.find((m) => m.id === mode)!;

  const handleRun = async () => {
    if (!input.trim()) { toast.error("Enter a task title first"); return; }
    setLoading(true);
    setResult(null);
    try {
      let data: AiResult = {};
      if (mode === "description") data = await aiGenerateDescription(input.trim());
      if (mode === "priority")    data = await aiSuggestPriority(input.trim());
      if (mode === "subtasks")    data = await aiBreakIntoSubtasks(input.trim());
      if (mode === "title")       data = await aiImproveTitle(input.trim());
      setResult(data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "AI request failed");
    } finally {
      setLoading(false);
    }
  };

  const PRIORITY_COLORS: Record<string, string> = {
    low: "text-sky-400", medium: "text-yellow-400",
    high: "text-orange-400", urgent: "text-red-400",
  };

  return (
    <>
      {/* Floating button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-4 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-lg hover:opacity-90 transition text-sm font-semibold"
      >
        <Sparkles size={16} />
        AI Assistant
      </button>

      {/* Panel */}
      {open && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/40"
            onClick={() => setOpen(false)}
          />
          <div className="fixed bottom-20 right-6 z-50 w-80 sm:w-96 bg-card border border-border rounded-2xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-gradient-to-r from-blue-600/10 to-violet-600/10">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-violet-400" />
                <span className="font-semibold text-sm">AI Task Assistant</span>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="p-1 rounded-lg hover:bg-accent">
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Mode picker */}
              <div className="relative">
                <select
                  value={mode}
                  onChange={(e) => { setMode(e.target.value as AiMode); setResult(null); }}
                  className="w-full bg-accent border border-border rounded-xl px-3 py-2.5 text-sm outline-none appearance-none pr-8 cursor-pointer"
                >
                  {MODES.map((m) => (
                    <option key={m.id} value={m.id}>{m.label}</option>
                  ))}
                </select>
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground" />
              </div>

              <p className="text-xs text-muted-foreground">{currentMode.desc}</p>

              {/* Input */}
              <input
                placeholder={currentMode.placeholder}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleRun()}
                className="w-full bg-accent border border-border rounded-xl px-3 py-2.5 text-sm outline-none focus:border-primary/40 transition"
              />

              <button
                type="button"
                onClick={handleRun}
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white text-sm font-semibold hover:opacity-90 transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? <><Loader2 size={15} className="animate-spin" /> Working…</> : "Generate"}
              </button>

              {/* Results */}
              {result && (
                <div className="bg-accent/60 border border-border rounded-xl p-4 space-y-2 text-sm">
                  {result.description && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1.5 font-medium">Generated description</p>
                      <p className="leading-relaxed">{result.description}</p>
                      <button
                        type="button"
                        onClick={() => { navigator.clipboard.writeText(result.description!); toast.success("Copied!"); }}
                        className="mt-2 text-xs text-muted-foreground hover:text-foreground transition"
                      >
                        Copy →
                      </button>
                    </div>
                  )}
                  {result.priority && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1.5 font-medium">Suggested priority</p>
                      <span className={`font-bold uppercase text-lg ${PRIORITY_COLORS[result.priority] || ""}`}>
                        {result.priority}
                      </span>
                      {result.reason && <p className="text-muted-foreground mt-1">{result.reason}</p>}
                    </div>
                  )}
                  {result.subtasks && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1.5 font-medium">Suggested subtasks</p>
                      <ul className="space-y-1.5">
                        {result.subtasks.map((st, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                              {i + 1}
                            </span>
                            {st}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {result.suggestions && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1.5 font-medium">Better titles</p>
                      <ul className="space-y-1.5">
                        {result.suggestions.map((s, i) => (
                          <li key={i} className="flex items-center justify-between gap-2 py-1.5 px-3 rounded-lg bg-card border border-border hover:border-primary/40 transition cursor-pointer"
                            onClick={() => { navigator.clipboard.writeText(s); toast.success("Copied!"); }}
                          >
                            <span>{s}</span>
                            <span className="text-[10px] text-muted-foreground">copy</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
