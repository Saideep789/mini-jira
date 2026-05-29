export enum WorkspaceRole {
  OWNER  = "owner",
  ADMIN  = "admin",
  MEMBER = "member",
  VIEWER = "viewer",
}

export const WORKSPACE_ROLE_RANK: Record<WorkspaceRole, number> = {
  [WorkspaceRole.VIEWER]: 0,
  [WorkspaceRole.MEMBER]: 1,
  [WorkspaceRole.ADMIN]:  2,
  [WorkspaceRole.OWNER]:  3,
};
