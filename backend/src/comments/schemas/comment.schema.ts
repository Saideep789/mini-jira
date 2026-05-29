import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";

export type CommentDocument = Comment & Document;

@Schema({ timestamps: true })
export class Comment {
  @Prop({ type: Types.ObjectId, ref: "Task", required: true, index: true })
  taskId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: "Workspace", required: true, index: true })
  workspaceId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: "User", required: true })
  userId: Types.ObjectId;

  /** Denormalized for display without joins */
  @Prop({ required: true })
  userName: string;

  @Prop({ required: true, minlength: 1, maxlength: 2000 })
  content: string;

  /** User IDs mentioned via @name in the comment */
  @Prop({ type: [Types.ObjectId], ref: "User", default: [] })
  mentions: Types.ObjectId[];
}

export const CommentSchema = SchemaFactory.createForClass(Comment);
CommentSchema.index({ taskId: 1, createdAt: 1 });
