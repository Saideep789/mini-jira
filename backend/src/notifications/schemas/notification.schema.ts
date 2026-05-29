import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";

export type NotificationDocument = Notification & Document;

export const NOTIFICATION_TYPES = [
  "task.assigned",
  "task.comment",
  "task.due_soon",
  "workspace.invited",
  "workspace.member_joined",
  "mention",
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

@Schema({ timestamps: true })
export class Notification {
  @Prop({ type: Types.ObjectId, ref: "User", required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: "Workspace" })
  workspaceId?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: "Task" })
  taskId?: Types.ObjectId;

  @Prop({ enum: NOTIFICATION_TYPES, required: true })
  type: NotificationType;

  @Prop({ required: true })
  title: string;

  @Prop()
  body?: string;

  @Prop({ default: false })
  read: boolean;
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);
NotificationSchema.index({ userId: 1, read: 1, createdAt: -1 });
