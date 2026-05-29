export type WorkspaceRole = "owner" | "admin" | "member";

export interface Workspace {
  _id: string;
  name: string;
  description?: string;
  ownerId: string;
  role: WorkspaceRole;
  createdAt?: string;
  updatedAt?: string;
}

export interface WorkspaceMember {
  _id: string;
  role: WorkspaceRole;
  user: {
    _id: string;
    name: string;
    email: string;
  };
  createdAt?: string;
}

export interface WorkspaceInvite {
  _id: string;
  email: string;
  role: WorkspaceRole;
  status: string;
  token: string;
  workspaceId: Workspace | string;
  workspaceName?: string;
  createdAt?: string;
}

export const ROLE_LABELS: Record<WorkspaceRole, string> = {
  owner: "Owner",
  admin: "Admin",
  member: "Member",
};
