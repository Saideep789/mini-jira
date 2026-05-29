import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";

export type TaskDocument = Task & Document;

export const TASK_PRIORITIES = ["low", "medium", "high", "urgent"] as const;
export const TASK_STATUSES  = ["todo", "in-progress", "review", "done"] as const;

export type TaskPriority = (typeof TASK_PRIORITIES)[number];
export type TaskStatus   = (typeof TASK_STATUSES)[number];

@Schema({ timestamps: true })
export class Task {
  @Prop({ type: Types.ObjectId, ref: "User", required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: "Workspace", required: true, index: true })
  workspaceId: Types.ObjectId;

  @Prop({ required: true })
  title: string;

  @Prop()
  description?: string;

  @Prop({ enum: TASK_STATUSES, default: "todo" })
  status: TaskStatus;

  @Prop({ enum: TASK_PRIORITIES, default: "medium" })
  priority: TaskPriority;

  @Prop()
  dueDate?: Date;

  /** Display name for the assignee (free text, no user ref required) */
  @Prop()
  assigneeName?: string;

  /** Optional ref to a real user if they're a workspace member */
  @Prop({ type: Types.ObjectId, ref: "User" })
  assigneeId?: Types.ObjectId;

  /** Short label tags e.g. ["frontend", "bug"] */
  @Prop({ type: [String], default: [] })
  tags: string[];
}

export const TaskSchema = SchemaFactory.createForClass(Task);

TaskSchema.index({ workspaceId: 1, createdAt: -1 });
TaskSchema.index({ userId: 1, workspaceId: 1 });
TaskSchema.index({ workspaceId: 1, status: 1 });
TaskSchema.index({ workspaceId: 1, priority: 1 });
TaskSchema.index({ workspaceId: 1, dueDate: 1 });
