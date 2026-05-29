export type ActivityAction =
  | "task.created" | "task.updated" | "task.deleted"
  | "task.moved"   | "task.assigned"
  | "comment.added"
  | "member.invited" | "member.joined" | "member.removed"
  | "workspace.created" | "workspace.updated";

export interface Activity {
  _id: string;
  workspaceId: string;
  taskId?: string;
  userId: string;
  userName: string;
  action: ActivityAction;
  meta: Record<string, string>;
  createdAt: string;
}
