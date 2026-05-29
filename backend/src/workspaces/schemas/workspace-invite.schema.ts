import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";

import { Document, Types } from "mongoose";

import { WorkspaceRole } from "../enums/workspace-role.enum";

export enum InviteStatus {
  PENDING = "pending",
  ACCEPTED = "accepted",
  DECLINED = "declined",
}

export type WorkspaceInviteDocument =
  WorkspaceInvite & Document;

@Schema({ timestamps: true })
export class WorkspaceInvite {
  @Prop({
    type: Types.ObjectId,
    ref: "Workspace",
    required: true,
    index: true,
  })
  workspaceId: Types.ObjectId;

  @Prop({ required: true, lowercase: true })
  email: string;

  @Prop({
    enum: Object.values(WorkspaceRole),
    default: WorkspaceRole.MEMBER,
  })
  role: WorkspaceRole;

  @Prop({
    type: Types.ObjectId,
    ref: "User",
    required: true,
  })
  invitedBy: Types.ObjectId;

  @Prop({
    enum: Object.values(InviteStatus),
    default: InviteStatus.PENDING,
  })
  status: InviteStatus;

  @Prop({ required: true, unique: true })
  token: string;
}

export const WorkspaceInviteSchema =
  SchemaFactory.createForClass(WorkspaceInvite);

WorkspaceInviteSchema.index({
  workspaceId: 1,
  email: 1,
  status: 1,
});
