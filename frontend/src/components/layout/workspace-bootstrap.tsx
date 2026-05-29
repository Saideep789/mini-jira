"use client";

import { useEffect } from "react";
import { getToken } from "@/lib/auth";
import { useWorkspaceStore } from "@/store/use-workspace-store";
import { useUserStore } from "@/store/use-user-store";

export default function WorkspaceBootstrap({
  children,
}: {
  children: React.ReactNode;
}) {
  const loadWorkspaces = useWorkspaceStore((s) => s.loadWorkspaces);
  const loadInvites = useWorkspaceStore((s) => s.loadInvites);
  const loadCurrentUser = useUserStore((s) => s.loadCurrentUser);

  useEffect(() => {
    if (!getToken()) return;
    loadCurrentUser();
    loadWorkspaces();
    loadInvites();
  }, [loadCurrentUser, loadWorkspaces, loadInvites]);

  return <>{children}</>;
}
