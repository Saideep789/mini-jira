"use client";

import { useState } from "react";

import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { useWorkspaceStore } from "@/store/use-workspace-store";

export default function CreateWorkspaceModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const createNewWorkspace = useWorkspaceStore(
    (s) => s.createNewWorkspace
  );

  const [name, setName] = useState("");
  const [description, setDescription] =
    useState("");
  const [saving, setSaving] = useState(false);

  const handleCreate = async () => {
    if (!name.trim()) {
      toast.error("Workspace name is required");
      return;
    }

    setSaving(true);

    try {
      await createNewWorkspace(
        name.trim(),
        description.trim() || undefined
      );

      toast.success("Workspace created");
      setName("");
      setDescription("");
      onClose();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to create workspace"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-zinc-900 border border-zinc-800 text-white max-w-md">
        <DialogHeader>
          <DialogTitle>Create workspace</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          <input
            placeholder="Workspace name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-3 rounded-xl bg-zinc-800 border border-zinc-700 outline-none focus:border-zinc-500"
          />

          <textarea
            placeholder="Description (optional)"
            value={description}
            onChange={(e) =>
              setDescription(e.target.value)
            }
            rows={3}
            className="w-full p-3 rounded-xl bg-zinc-800 border border-zinc-700 outline-none focus:border-zinc-500"
          />

          <button
            type="button"
            disabled={saving}
            onClick={handleCreate}
            className="w-full bg-white text-black py-3 rounded-xl font-semibold hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "Creating..." : "Create workspace"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
