"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Users, Mail, UserPlus, Shield, Crown, X } from "lucide-react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import CreateWorkspaceModal from "@/components/workspace/create-workspace-modal";
import { getToken } from "@/lib/auth";
import { useWorkspaceStore } from "@/store/use-workspace-store";
import { ROLE_LABELS, WorkspaceRole, WorkspaceMember } from "@/types/workspace";
import { getWorkspaceMembers, inviteWorkspaceMember } from "@/lib/api";

const ROLE_ICONS: Record<WorkspaceRole, React.ReactNode> = {
  owner: <Crown size={13} className="text-amber-400" />,
  admin: <Shield size={13} className="text-blue-400" />,
  member: <Users size={13} className="text-zinc-400" />,
};

export default function TeamsPage() {
  const router = useRouter();
  const {
    workspaces,
    activeWorkspace,
    pendingInvites,
    loading,
    loadWorkspaces,
    loadInvites,
    acceptPendingInvite,
  } = useWorkspaceStore();

  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [membersLoading, setMembersLoading] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  // Invite form state
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<WorkspaceRole>("member");
  const [inviting, setInviting] = useState(false);
  const [showInviteForm, setShowInviteForm] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }
    loadWorkspaces();
    loadInvites();
  }, [router, loadWorkspaces, loadInvites]);

  // Load members whenever the active workspace changes
  useEffect(() => {
    if (!activeWorkspace) return;
    setMembersLoading(true);
    getWorkspaceMembers(activeWorkspace._id)
      .then(setMembers)
      .catch(() => setMembers([]))
      .finally(() => setMembersLoading(false));
  }, [activeWorkspace]);

  const handleAccept = async (token: string) => {
    try {
      await acceptPendingInvite(token);
      toast.success("Invite accepted");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to accept invite"
      );
    }
  };

  const handleInvite = async () => {
    if (!inviteEmail.trim()) {
      toast.error("Enter an email address");
      return;
    }
    if (!activeWorkspace) {
      toast.error("No active workspace selected");
      return;
    }
    setInviting(true);
    try {
      await inviteWorkspaceMember(activeWorkspace._id, {
        email: inviteEmail.trim(),
        role: inviteRole,
      });
      toast.success(`Invite sent to ${inviteEmail.trim()}`);
      setInviteEmail("");
      setShowInviteForm(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to send invite"
      );
    } finally {
      setInviting(false);
    }
  };

  const canInvite =
    activeWorkspace?.role === "owner" || activeWorkspace?.role === "admin";

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600/30 to-pink-600/30 border border-zinc-700 flex items-center justify-center">
              <Users size={18} className="text-violet-400" />
            </div>
            <h1 className="text-4xl font-bold">Team &amp; People</h1>
          </div>
          <p className="text-zinc-400 mt-1 ml-12">
            Members, invites, and roles in{" "}
            <span className="text-white font-medium">
              {activeWorkspace?.name || "your active workspace"}
            </span>
            .
          </p>
        </div>
        <div className="flex items-center gap-3">
          {canInvite && (
            <button
              type="button"
              onClick={() => setShowInviteForm((v) => !v)}
              className="flex items-center gap-2 bg-white text-black px-5 py-3 rounded-xl font-semibold hover:opacity-90 transition"
            >
              <UserPlus size={16} />
              Invite Member
            </button>
          )}
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="flex items-center gap-2 bg-zinc-900 border border-zinc-700 text-zinc-200 px-5 py-3 rounded-xl font-semibold hover:bg-zinc-800 transition text-sm"
          >
            New Workspace
          </button>
        </div>
      </div>

      {/* ── Invite form (collapsible) ── */}
      {showInviteForm && canInvite && (
        <div className="mb-6 bg-zinc-900 border border-zinc-700 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold flex items-center gap-2">
              <UserPlus size={16} className="text-violet-400" />
              Invite to {activeWorkspace?.name}
            </h3>
            <button
              type="button"
              onClick={() => setShowInviteForm(false)}
              className="text-zinc-500 hover:text-white transition"
              aria-label="Close invite form"
            >
              <X size={18} />
            </button>
          </div>
          <div className="flex flex-wrap gap-3">
            <input
              type="email"
              placeholder="colleague@example.com"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleInvite()}
              className="flex-1 min-w-48 bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 outline-none focus:border-zinc-500 transition text-sm"
            />
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as WorkspaceRole)}
              className="bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 outline-none focus:border-zinc-500 transition text-sm text-zinc-200"
            >
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
            <button
              type="button"
              onClick={handleInvite}
              disabled={inviting}
              className="bg-white text-black px-5 py-2.5 rounded-xl font-semibold text-sm hover:opacity-90 transition disabled:opacity-50"
            >
              {inviting ? "Sending…" : "Send Invite"}
            </button>
          </div>
        </div>
      )}

      {/* ── Pending invitations ── */}
      {pendingInvites.length > 0 && (
        <section className="mb-8 bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Mail size={18} className="text-amber-400" />
            Pending Invitations
            <span className="ml-1 text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
              {pendingInvites.length}
            </span>
          </h2>

          <div className="space-y-3">
            {pendingInvites.map((invite) => {
              const ws =
                typeof invite.workspaceId === "object"
                  ? invite.workspaceId
                  : null;
              return (
                <div
                  key={invite._id}
                  className="flex flex-wrap items-center justify-between gap-3 bg-zinc-800 rounded-xl p-4 border border-zinc-700"
                >
                  <div>
                    <p className="font-medium">{ws?.name || "Workspace"}</p>
                    <p className="text-sm text-zinc-400">
                      You&#39;re invited as{" "}
                      <span className="text-zinc-200">{ROLE_LABELS[invite.role]}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAccept(invite.token)}
                    className="bg-white text-black px-4 py-2 rounded-xl text-sm font-semibold hover:opacity-90 transition"
                  >
                    Accept
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── Current workspace members ── */}
      {activeWorkspace ? (
        <section className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <h2 className="text-lg font-semibold mb-5 flex items-center gap-2">
            <Users size={18} className="text-zinc-400" />
            Members of{" "}
            <span className="text-white">{activeWorkspace.name}</span>
          </h2>

          {membersLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-14 bg-zinc-800 rounded-xl border border-zinc-700 animate-pulse"
                />
              ))}
            </div>
          ) : members.length === 0 ? (
            <p className="text-zinc-500 text-sm">No members found.</p>
          ) : (
            <div className="space-y-2">
              {members.map((member) => {
                const memberInitials = member.user.name
                  ? member.user.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2)
                  : "?";
                return (
                  <div
                    key={member._id}
                    className="flex items-center justify-between gap-4 bg-zinc-800/60 border border-zinc-700/50 rounded-xl px-4 py-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600/40 to-violet-600/40 border border-zinc-600 flex items-center justify-center text-xs font-bold shrink-0">
                        {memberInitials}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-sm truncate">
                          {member.user.name}
                        </p>
                        <p className="text-xs text-zinc-500 truncate">
                          {member.user.email}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-800 border border-zinc-700 shrink-0">
                      {ROLE_ICONS[member.role]}
                      <span className="text-xs text-zinc-300 capitalize">
                        {ROLE_LABELS[member.role]}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      ) : !loading ? (
        <div className="text-center py-20">
          <p className="text-zinc-500 mb-4">No active workspace selected.</p>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="bg-white text-black px-6 py-3 rounded-xl font-semibold hover:opacity-90 transition"
          >
            Create a workspace
          </button>
        </div>
      ) : null}

      <CreateWorkspaceModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
    </DashboardLayout>
  );
}
