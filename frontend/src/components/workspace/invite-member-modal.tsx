"use client";

import { useState } from "react";

import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { inviteWorkspaceMember } from "@/lib/api";

import { WorkspaceRole } from "@/types/workspace";

export default function InviteMemberModal({
  open,
  onClose,
  workspaceId,
  onInvited,
}: {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  onInvited?: () => void;
}) {
  const [email, setEmail] = useState("");
  const [role, setRole] =
    useState<WorkspaceRole>("member");
  const [saving, setSaving] = useState(false);

  const handleInvite = async () => {
    if (!email.trim()) {
      toast.error("Email is required");
      return;
    }

    setSaving(true);

    try {
      const invite = await inviteWorkspaceMember(
        workspaceId,
        { email: email.trim(), role }
      );

      toast.success(
        `Invite sent to ${invite.email}`
      );

      setEmail("");
      setRole("member");
      onInvited?.();
      onClose();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to send invite"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-zinc-900 border border-zinc-800 text-white max-w-md">
        <DialogHeader>
          <DialogTitle>Invite team member</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          <input
            type="email"
            placeholder="colleague@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 rounded-xl bg-zinc-800 border border-zinc-700 outline-none focus:border-zinc-500"
          />

          <select
            value={role}
            onChange={(e) =>
              setRole(e.target.value as WorkspaceRole)
            }
            className="w-full p-3 rounded-xl bg-zinc-800 border border-zinc-700 outline-none"
          >
            <option value="member">Member</option>
            <option value="admin">Admin</option>
          </select>

          <p className="text-xs text-zinc-500">
            They must register with this email, then accept the invite from Teams.
          </p>

          <button
            type="button"
            disabled={saving}
            onClick={handleInvite}
            className="w-full bg-white text-black py-3 rounded-xl font-semibold hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "Sending..." : "Send invite"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
