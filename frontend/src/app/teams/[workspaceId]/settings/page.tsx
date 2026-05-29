"use client";

import { useEffect, useState } from "react";

import Link from "next/link";

import { useParams, useRouter } from "next/navigation";

import { toast } from "sonner";

import { ArrowLeft, Trash2 } from "lucide-react";

import DashboardLayout from "@/components/layout/dashboard-layout";

import { getToken } from "@/lib/auth";

import {
  deleteWorkspace,
  getWorkspace,
  getWorkspaceInvites,
} from "@/lib/api";

import { useWorkspaceStore } from "@/store/use-workspace-store";

import {
  ROLE_LABELS,
  Workspace,
  WorkspaceInvite,
} from "@/types/workspace";

export default function WorkspaceSettingsPage() {
  const params = useParams();
  const router = useRouter();
  const workspaceId = params.workspaceId as string;

  const loadWorkspaces = useWorkspaceStore(
    (s) => s.loadWorkspaces
  );

  const [workspace, setWorkspace] =
    useState<Workspace | null>(null);

  const [invites, setInvites] = useState<
    WorkspaceInvite[]
  >([]);

  const [loading, setLoading] = useState(true);

  const isOwner = workspace?.role === "owner";

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }

    Promise.all([
      getWorkspace(workspaceId),
      getWorkspaceInvites(workspaceId).catch(
        () => []
      ),
    ])
      .then(([ws, pending]) => {
        setWorkspace(ws);
        setInvites(pending);
      })
      .catch(() =>
        toast.error("Failed to load settings")
      )
      .finally(() => setLoading(false));
  }, [workspaceId, router]);

  const handleDelete = async () => {
    if (
      !confirm(
        "Delete this workspace permanently? All tasks will remain in DB but become inaccessible."
      )
    ) {
      return;
    }

    try {
      await deleteWorkspace(workspaceId);
      toast.success("Workspace deleted");
      await loadWorkspaces();
      router.push("/teams");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to delete workspace"
      );
    }
  };

  return (
    <DashboardLayout>
      <Link
        href="/teams"
        className="inline-flex items-center gap-2 text-zinc-400 hover:text-white text-sm mb-6"
      >
        <ArrowLeft size={16} />
        Back to teams
      </Link>

      <h1 className="text-3xl font-bold mb-2">
        Workspace settings
      </h1>
      <p className="text-zinc-400 mb-8">
        {workspace?.name}
      </p>

      {loading ? (
        <div className="h-48 bg-zinc-900 rounded-2xl border border-zinc-800 animate-pulse" />
      ) : (
        <div className="space-y-6 max-w-2xl">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
            <h2 className="font-semibold mb-4">
              General
            </h2>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-zinc-500">Name</dt>
                <dd className="mt-1">{workspace?.name}</dd>
              </div>
              <div>
                <dt className="text-zinc-500">
                  Description
                </dt>
                <dd className="mt-1">
                  {workspace?.description ||
                    "—"}
                </dd>
              </div>
              <div>
                <dt className="text-zinc-500">
                  Your role
                </dt>
                <dd className="mt-1">
                  {workspace
                    ? ROLE_LABELS[workspace.role]
                    : "—"}
                </dd>
              </div>
            </dl>
          </div>

          {(workspace?.role === "owner" ||
            workspace?.role === "admin") &&
          invites.length > 0 ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
              <h2 className="font-semibold mb-4">
                Pending invites
              </h2>
              <ul className="space-y-2 text-sm">
                {invites.map((inv) => (
                  <li
                    key={inv._id}
                    className="flex justify-between bg-zinc-800 rounded-lg px-3 py-2"
                  >
                    <span>{inv.email}</span>
                    <span className="text-zinc-500">
                      {ROLE_LABELS[inv.role]}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="bg-zinc-900 border border-red-500/30 rounded-2xl p-6">
            <h2 className="font-semibold text-red-400 mb-2">
              Danger zone
            </h2>
            <p className="text-sm text-zinc-400 mb-4">
              Only the workspace owner can delete the workspace.
            </p>

            {isOwner ? (
              <button
                type="button"
                onClick={handleDelete}
                className="flex items-center gap-2 border border-red-500/50 text-red-400 px-4 py-2 rounded-xl hover:bg-red-500/10"
              >
                <Trash2 size={16} />
                Delete workspace
              </button>
            ) : (
              <p className="text-sm text-zinc-500">
                You need owner permissions to delete.
              </p>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
