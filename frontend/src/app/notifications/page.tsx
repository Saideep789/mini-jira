"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Mail, Bell } from "lucide-react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { getToken } from "@/lib/auth";
import { useWorkspaceStore } from "@/store/use-workspace-store";
import { ROLE_LABELS } from "@/types/workspace";

export default function NotificationsPage() {
  const router = useRouter();
  const { pendingInvites, loading, loadInvites, acceptPendingInvite } =
    useWorkspaceStore();

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }
    loadInvites();
  }, [router, loadInvites]);

  const handleAccept = async (token: string) => {
    try {
      await acceptPendingInvite(token);
      toast.success("Invite accepted! Workspace added.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to accept invite"
      );
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-4xl font-bold">Notifications</h1>
        <p className="text-zinc-400 mt-2">
          Pending workspace invitations and alerts.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-20 bg-zinc-900 rounded-2xl border border-zinc-800 animate-pulse"
            />
          ))}
        </div>
      ) : pendingInvites.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-4">
            <Bell size={28} className="text-zinc-600" />
          </div>
          <h2 className="text-xl font-semibold text-zinc-300">
            All caught up
          </h2>
          <p className="text-zinc-500 mt-2 text-sm">
            No pending workspace invitations.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2 text-zinc-300">
            <Mail size={18} />
            Pending invitations ({pendingInvites.length})
          </h2>

          {pendingInvites.map((invite) => {
            const ws =
              typeof invite.workspaceId === "object"
                ? invite.workspaceId
                : null;

            return (
              <div
                key={invite._id}
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 hover:border-zinc-700 transition"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600/30 to-violet-600/30 border border-zinc-700 flex items-center justify-center font-bold text-sm">
                    {(ws?.name || "W").charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold">
                      {ws?.name || "Workspace invitation"}
                    </p>
                    <p className="text-sm text-zinc-400 mt-0.5">
                      You were invited as{" "}
                      <span className="text-zinc-300">
                        {ROLE_LABELS[invite.role]}
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleAccept(invite.token)}
                  className="bg-white text-black px-5 py-2 rounded-xl text-sm font-semibold hover:opacity-90 transition"
                >
                  Accept invite
                </button>
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
