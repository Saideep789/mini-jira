import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";

import { Document, Types } from "mongoose";

import { WorkspaceRole } from "../enums/workspace-role.enum";

export type WorkspaceMemberDocument =
  WorkspaceMember & Document;

@Schema({ timestamps: true })
export class WorkspaceMember {
  @Prop({
    type: Types.ObjectId,
    ref: "Workspace",
    required: true,
    index: true,
  })
  workspaceId: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  })
  userId: Types.ObjectId;

  @Prop({
    enum: Object.values(WorkspaceRole),
    default: WorkspaceRole.MEMBER,
  })
  role: WorkspaceRole;
}

export const WorkspaceMemberSchema =
  SchemaFactory.createForClass(WorkspaceMember);

WorkspaceMemberSchema.index(
  { workspaceId: 1, userId: 1 },
  { unique: true }
);
