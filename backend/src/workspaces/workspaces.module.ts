import { Module } from "@nestjs/common";

import { MongooseModule } from "@nestjs/mongoose";

import { AuthModule } from "../auth/auth.module";

import { UsersModule } from "../users/users.module";

import {
  WorkspaceInvite,
  WorkspaceInviteSchema,
} from "./schemas/workspace-invite.schema";

import {
  WorkspaceMember,
  WorkspaceMemberSchema,
} from "./schemas/workspace-member.schema";

import {
  Workspace,
  WorkspaceSchema,
} from "./schemas/workspace.schema";

import { WorkspacesController } from "./workspaces.controller";

import { WorkspacesService } from "./workspaces.service";

@Module({
  imports: [
    AuthModule,
    UsersModule,

    MongooseModule.forFeature([
      { name: Workspace.name, schema: WorkspaceSchema },
      {
        name: WorkspaceMember.name,
        schema: WorkspaceMemberSchema,
      },
      {
        name: WorkspaceInvite.name,
        schema: WorkspaceInviteSchema,
      },
    ]),
  ],

  controllers: [WorkspacesController],

  providers: [WorkspacesService],

  exports: [WorkspacesService],
})
export class WorkspacesModule {}
