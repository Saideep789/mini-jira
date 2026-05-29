export interface Comment {
  _id: string;
  taskId: string;
  workspaceId: string;
  userId: string;
  userName: string;
  content: string;
  mentions: string[];
  createdAt: string;
}
