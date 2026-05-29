export type NotificationType =
  | "task.assigned" | "task.comment" | "task.due_soon"
  | "workspace.invited" | "workspace.member_joined" | "mention";

export interface AppNotification {
  _id: string;
  userId: string;
  workspaceId?: string;
  taskId?: string;
  type: NotificationType;
  title: string;
  body?: string;
  read: boolean;
  createdAt: string;
}
