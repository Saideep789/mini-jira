import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";

export type ActivityDocument = Activity & Document;

export const ACTIVITY_ACTIONS = [
  "task.created",
  "task.updated",
  "task.deleted",
  "task.moved",
  "task.assigned",
  "comment.added",
  "member.invited",
  "member.joined",
  "member.removed",
  "workspace.created",
  "workspace.updated",
] as const;

export type ActivityAction = (typeof ACTIVITY_ACTIONS)[number];

@Schema({ timestamps: true })
export class Activity {
  @Prop({ type: Types.ObjectId, ref: "Workspace", required: true, index: true })
  workspaceId: Types.ObjectId;

  /** The task this activity relates to (optional — workspace-level events won't have one) */
  @Prop({ type: Types.ObjectId, ref: "Task", index: true })
  taskId?: Types.ObjectId;

  /** User who performed the action */
  @Prop({ type: Types.ObjectId, ref: "User", required: true })
  userId: Types.ObjectId;

  /** Denormalized name so we don't need to join every time */
  @Prop({ required: true })
  userName: string;

  @Prop({ enum: ACTIVITY_ACTIONS, required: true })
  action: ActivityAction;

  /**
   * Flexible metadata bag.
   * e.g. { from: "todo", to: "done" } for task.moved
   * e.g. { title: "Fix login bug" } for task.created
   */
  @Prop({ type: Object, default: {} })
  meta: Record<string, unknown>;
}

export const ActivitySchema = SchemaFactory.createForClass(Activity);

ActivitySchema.index({ workspaceId: 1, createdAt: -1 });
ActivitySchema.index({ taskId: 1, createdAt: -1 });
