"use client";

import { useEffect, useState } from "react";

import Link from "next/link";

import { useParams, useRouter } from "next/navigation";

import { toast } from "sonner";

import { ArrowLeft, UserPlus } from "lucide-react";

import DashboardLayout from "@/components/layout/dashboard-layout";

import InviteMemberModal from "@/components/workspace/invite-member-modal";

import TaskAvatar from "@/components/task/task-avatar";

import { getToken } from "@/lib/auth";

import {
  getWorkspace,
  getWorkspaceMembers,
  removeWorkspaceMember,
} from "@/lib/api";

import { useWorkspaceStore } from "@/store/use-workspace-store";

import {
  ROLE_LABELS,
  Workspace,
  WorkspaceMember,
} from "@/types/workspace";

export default function MembersPage() {
  const params = useParams();
  const router = useRouter();
  const workspaceId = params.workspaceId as string;

  const activeWorkspace = useWorkspaceStore(
    (s) => s.activeWorkspace
  );

  const switchWorkspace = useWorkspaceStore(
    (s) => s.switchWorkspace
  );

  const [workspace, setWorkspace] =
    useState<Workspace | null>(null);

  const [members, setMembers] = useState<
    WorkspaceMember[]
  >([]);

  const [inviteOpen, setInviteOpen] =
    useState(false);

  const [loading, setLoading] = useState(true);

  const canManage =
    workspace?.role === "owner" ||
    workspace?.role === "admin";

  const load = async () => {
    const [ws, list] = await Promise.all([
      getWorkspace(workspaceId),
      getWorkspaceMembers(workspaceId),
    ]);

    setWorkspace(ws);
    setMembers(list);

    if (activeWorkspace?._id !== workspaceId) {
      switchWorkspace(ws);
    }
  };

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }

    load()
      .catch(() =>
        toast.error("Failed to load members")
      )
      .finally(() => setLoading(false));
  }, [workspaceId, router]);

  const handleRemove = async (memberId: string) => {
    if (!confirm("Remove this member?")) return;

    try {
      await removeWorkspaceMember(
        workspaceId,
        memberId
      );

      toast.success("Member removed");
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to remove member"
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

      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">
            {workspace?.name || "Members"}
          </h1>
          <p className="text-zinc-400 mt-1">
            Manage who has access to this workspace.
          </p>
        </div>

        {canManage ? (
          <button
            type="button"
            onClick={() => setInviteOpen(true)}
            className="flex items-center gap-2 bg-white text-black px-5 py-3 rounded-xl font-semibold"
          >
            <UserPlus size={18} />
            Invite member
          </button>
        ) : null}
      </div>

      {loading ? (
        <div className="h-40 bg-zinc-900 rounded-2xl border border-zinc-800 animate-pulse" />
      ) : (
        <div className="space-y-3">
          {members.map((member) => (
            <div
              key={member._id}
              className="flex flex-wrap items-center justify-between gap-4 bg-zinc-900 border border-zinc-800 rounded-2xl p-5"
            >
              <div className="flex items-center gap-4">
                <TaskAvatar
                  name={member.user?.name}
                  size="lg"
                />
                <div>
                  <p className="font-semibold">
                    {member.user?.name}
                  </p>
                  <p className="text-sm text-zinc-400">
                    {member.user?.email}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-sm px-3 py-1 rounded-full bg-zinc-800 border border-zinc-700">
                  {ROLE_LABELS[member.role]}
                </span>

                {canManage &&
                member.role !== "owner" ? (
                  <button
                    type="button"
                    onClick={() =>
                      handleRemove(member._id)
                    }
                    className="text-sm text-red-400 border border-red-500/40 px-3 py-1 rounded-lg hover:bg-red-500/10"
                  >
                    Remove
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}

      <InviteMemberModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        workspaceId={workspaceId}
        onInvited={load}
      />
    </DashboardLayout>
  );
}
