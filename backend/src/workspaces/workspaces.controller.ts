import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";

import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";

import { GetUser } from "../common/decorators/get-user.decorator";

import { AcceptInviteDto } from "./dto/accept-invite.dto";

import { CreateWorkspaceDto } from "./dto/create-workspace.dto";

import { InviteMemberDto } from "./dto/invite-member.dto";

import { UpdateMemberRoleDto } from "./dto/update-member-role.dto";

import { WorkspacesService } from "./workspaces.service";

@UseGuards(JwtAuthGuard)
@Controller("workspaces")
export class WorkspacesController {
  constructor(
    private workspacesService: WorkspacesService
  ) {}

  @Get("invites/me")
  listMyInvites(
    @GetUser() user: { userId: string }
  ) {
    return this.workspacesService.listMyPendingInvites(
      user.userId
    );
  }

  @Post("invites/accept")
  acceptInvite(
    @GetUser() user: { userId: string },
    @Body() body: AcceptInviteDto
  ) {
    return this.workspacesService.acceptInvite(
      user.userId,
      body.token
    );
  }

  @Post()
  create(
    @GetUser() user: { userId: string },
    @Body() body: CreateWorkspaceDto
  ) {
    return this.workspacesService.create(
      user.userId,
      body
    );
  }

  @Get()
  findMine(@GetUser() user: { userId: string }) {
    return this.workspacesService.findUserWorkspaces(
      user.userId
    );
  }

  @Get(":id")
  findOne(
    @GetUser() user: { userId: string },
    @Param("id") id: string
  ) {
    return this.workspacesService.findOne(
      id,
      user.userId
    );
  }

  @Delete(":id")
  remove(
    @GetUser() user: { userId: string },
    @Param("id") id: string
  ) {
    return this.workspacesService.remove(
      id,
      user.userId
    );
  }

  @Get(":id/members")
  listMembers(
    @GetUser() user: { userId: string },
    @Param("id") id: string
  ) {
    return this.workspacesService.listMembers(
      id,
      user.userId
    );
  }

  @Patch(":id/members/:memberId/role")
  updateMemberRole(
    @GetUser() user: { userId: string },
    @Param("id") id: string,
    @Param("memberId") memberId: string,
    @Body() body: UpdateMemberRoleDto
  ) {
    return this.workspacesService.updateMemberRole(
      id,
      user.userId,
      memberId,
      body.role
    );
  }

  @Delete(":id/members/:memberId")
  removeMember(
    @GetUser() user: { userId: string },
    @Param("id") id: string,
    @Param("memberId") memberId: string
  ) {
    return this.workspacesService.removeMember(
      id,
      user.userId,
      memberId
    );
  }

  @Post(":id/invites")
  invite(
    @GetUser() user: { userId: string },
    @Param("id") id: string,
    @Body() body: InviteMemberDto
  ) {
    return this.workspacesService.inviteMember(
      id,
      user.userId,
      body
    );
  }

  @Get(":id/invites")
  listInvites(
    @GetUser() user: { userId: string },
    @Param("id") id: string
  ) {
    return this.workspacesService.listWorkspaceInvites(
      id,
      user.userId
    );
  }
}
