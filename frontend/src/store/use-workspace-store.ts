import { create } from "zustand";

import {
  acceptInvite,
  createWorkspace,
  getMyInvites,
  getWorkspaces,
} from "@/lib/api";

import {
  clearActiveWorkspaceId,
  getActiveWorkspaceId,
  setActiveWorkspaceId,
} from "@/lib/workspace-storage";

import {
  Workspace,
  WorkspaceInvite,
} from "@/types/workspace";

type WorkspaceState = {
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  pendingInvites: WorkspaceInvite[];
  loading: boolean;
  loadWorkspaces: () => Promise<void>;
  loadInvites: () => Promise<void>;
  switchWorkspace: (workspace: Workspace) => void;
  addWorkspace: (workspace: Workspace) => void;
  createNewWorkspace: (
    name: string,
    description?: string
  ) => Promise<Workspace>;
  acceptPendingInvite: (token: string) => Promise<void>;
};

export const useWorkspaceStore = create<WorkspaceState>(
  (set, get) => ({
    workspaces: [],
    activeWorkspace: null,
    pendingInvites: [],
    loading: true,

    loadWorkspaces: async () => {
      set({ loading: true });

      try {
        const workspaces = await getWorkspaces();
        const savedId = getActiveWorkspaceId();

        const active =
          workspaces.find((w) => w._id === savedId) ||
          workspaces[0] ||
          null;

        if (active) {
          setActiveWorkspaceId(active._id);
        } else {
          clearActiveWorkspaceId();
        }

        set({
          workspaces,
          activeWorkspace: active,
        });
      } catch {
        clearActiveWorkspaceId();
        set({
          workspaces: [],
          activeWorkspace: null,
        });
      } finally {
        set({ loading: false });
      }
    },

    loadInvites: async () => {
      try {
        const pendingInvites = await getMyInvites();
        set({ pendingInvites });
      } catch {
        set({ pendingInvites: [] });
      }
    },

    switchWorkspace: (workspace) => {
      setActiveWorkspaceId(workspace._id);
      set({ activeWorkspace: workspace });
    },

    addWorkspace: (workspace) => {
      set((state) => ({
        workspaces: [workspace, ...state.workspaces],
        activeWorkspace: workspace,
      }));
      setActiveWorkspaceId(workspace._id);
    },

    createNewWorkspace: async (name, description) => {
      const workspace = await createWorkspace({
        name,
        description,
      });

      get().addWorkspace(workspace);

      return workspace;
    },

    acceptPendingInvite: async (token) => {
      const result = await acceptInvite(token);

      await get().loadWorkspaces();
      await get().loadInvites();

      if (result.workspace) {
        get().switchWorkspace(result.workspace);
      }
    },
  })
);
