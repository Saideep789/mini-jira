"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LayoutDashboard, Users, Plus, Layers } from "lucide-react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import CreateWorkspaceModal from "@/components/workspace/create-workspace-modal";
import { useWorkspaceStore } from "@/store/use-workspace-store";
import { getToken } from "@/lib/auth";
import { ROLE_LABELS } from "@/types/workspace";

export default function ProjectsPage() {
  const router = useRouter();
  const { workspaces, loading, loadWorkspaces, switchWorkspace } =
    useWorkspaceStore();
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }
    loadWorkspaces();
  }, [router, loadWorkspaces]);

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600/30 to-violet-600/30 border border-zinc-700 flex items-center justify-center">
              <Layers size={18} className="text-blue-400" />
            </div>
            <h1 className="text-4xl font-bold">Workspaces</h1>
          </div>
          <p className="text-zinc-400 mt-1 ml-12">
            Your project spaces — each with its own board, tasks, and team.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="flex items-center gap-2 bg-white text-black px-5 py-3 rounded-xl font-semibold hover:opacity-90 transition"
        >
          <Plus size={18} />
          New Workspace
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-52 bg-zinc-900 rounded-2xl border border-zinc-800 animate-pulse"
            />
          ))}
        </div>
      ) : workspaces.length === 0 ? (
        <div className="text-center py-24 flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center">
            <Layers size={28} className="text-zinc-600" />
          </div>
          <p className="text-zinc-400 text-lg font-medium">No workspaces yet</p>
          <p className="text-zinc-600 text-sm max-w-xs">
            Create your first workspace to start organizing tasks and collaborating with your team.
          </p>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="mt-2 bg-white text-black px-6 py-3 rounded-xl font-semibold hover:opacity-90 transition"
          >
            Create your first workspace
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {workspaces.map((ws) => (
            <div
              key={ws._id}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 hover:border-zinc-600 transition flex flex-col"
            >
              {/* Workspace avatar + name */}
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600/30 to-violet-600/30 border border-zinc-700 flex items-center justify-center text-lg font-bold shrink-0">
                  {ws.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg font-semibold truncate">{ws.name}</h2>
                  <p className="text-zinc-400 text-sm line-clamp-2 mt-0.5">
                    {ws.description || "No description"}
                  </p>
                </div>
              </div>

              {/* Role badge */}
              <div className="flex items-center gap-2 mb-5">
                <span className="text-xs px-2 py-1 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-300 capitalize">
                  {ROLE_LABELS[ws.role]}
                </span>
              </div>

              {/* Actions */}
              <div className="flex gap-2 mt-auto">
                <button
                  type="button"
                  onClick={() => {
                    switchWorkspace(ws);
                    router.push("/dashboard");
                  }}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-white text-black py-2.5 rounded-xl font-medium text-sm hover:opacity-90 transition"
                >
                  <LayoutDashboard size={15} />
                  Open Board
                </button>

                <Link
                  href="/teams"
                  onClick={() => switchWorkspace(ws)}
                  className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-zinc-700 text-sm hover:bg-zinc-800 transition"
                  title="View team members"
                >
                  <Users size={15} />
                  Team
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      <CreateWorkspaceModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
    </DashboardLayout>
  );
}
