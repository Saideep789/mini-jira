"use client";

import { useState } from "react";

import {
  Check,
  ChevronDown,
  Plus,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import CreateWorkspaceModal from "@/components/workspace/create-workspace-modal";

import { useWorkspaceStore } from "@/store/use-workspace-store";

import { ROLE_LABELS } from "@/types/workspace";

export default function WorkspaceSwitcher() {
  const {
    workspaces,
    activeWorkspace,
    loading,
    switchWorkspace,
  } = useWorkspaceStore();

  const [createOpen, setCreateOpen] =
    useState(false);

  if (loading) {
    return (
      <div className="h-9 w-36 bg-zinc-800 rounded-xl animate-pulse shrink-0" />
    );
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center gap-2 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 transition text-sm font-medium shrink-0 max-w-[200px]">
          <span className="truncate">
            {activeWorkspace?.name ||
              "Select workspace"}
          </span>
          <ChevronDown size={16} className="shrink-0" />
        </DropdownMenuTrigger>

        <DropdownMenuContent className="bg-zinc-900 border-zinc-800 text-white min-w-[220px]">
          <DropdownMenuLabel>
            Workspaces
          </DropdownMenuLabel>

          <DropdownMenuSeparator className="bg-zinc-800" />

          {workspaces.length === 0 ? (
            <p className="px-2 py-2 text-xs text-zinc-500">
              No workspaces yet
            </p>
          ) : (
            workspaces.map((ws) => (
              <DropdownMenuItem
                key={ws._id}
                onClick={() => switchWorkspace(ws)}
                className="flex items-center justify-between cursor-pointer focus:bg-zinc-800"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">
                    {ws.name}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {ROLE_LABELS[ws.role]}
                  </p>
                </div>

                {activeWorkspace?._id === ws._id ? (
                  <Check
                    size={16}
                    className="text-green-400 shrink-0"
                  />
                ) : null}
              </DropdownMenuItem>
            ))
          )}

          <DropdownMenuSeparator className="bg-zinc-800" />

          <DropdownMenuItem
            onClick={() => setCreateOpen(true)}
            className="cursor-pointer focus:bg-zinc-800"
          >
            <Plus size={16} className="mr-2" />
            Create workspace
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <CreateWorkspaceModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
    </>
  );
}
