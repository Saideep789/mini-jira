import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { InjectModel } from "@nestjs/mongoose";

import { randomUUID } from "crypto";

import { Model, Types } from "mongoose";

import { UsersService } from "../users/users.service";

import { CreateWorkspaceDto } from "./dto/create-workspace.dto";

import { InviteMemberDto } from "./dto/invite-member.dto";

import {
  WORKSPACE_ROLE_RANK,
  WorkspaceRole,
} from "./enums/workspace-role.enum";

import {
  InviteStatus,
  WorkspaceInvite,
  WorkspaceInviteDocument,
} from "./schemas/workspace-invite.schema";

import {
  WorkspaceMember,
  WorkspaceMemberDocument,
} from "./schemas/workspace-member.schema";

import {
  Workspace,
  WorkspaceDocument,
} from "./schemas/workspace.schema";

@Injectable()
export class WorkspacesService {
  constructor(
    @InjectModel(Workspace.name)
    private workspaceModel: Model<WorkspaceDocument>,

    @InjectModel(WorkspaceMember.name)
    private memberModel: Model<WorkspaceMemberDocument>,

    @InjectModel(WorkspaceInvite.name)
    private inviteModel: Model<WorkspaceInviteDocument>,

    private usersService: UsersService
  ) {}

  async getMembership(
    workspaceId: string,
    userId: string
  ) {
    return this.memberModel.findOne({
      workspaceId: new Types.ObjectId(workspaceId),
      userId: new Types.ObjectId(userId),
    });
  }

  async requireMember(
    workspaceId: string,
    userId: string
  ) {
    const membership = await this.getMembership(
      workspaceId,
      userId
    );

    if (!membership) {
      throw new ForbiddenException(
        "You are not a member of this workspace"
      );
    }

    return membership;
  }

  async requireMinRole(
    workspaceId: string,
    userId: string,
    minRole: WorkspaceRole
  ) {
    const membership = await this.requireMember(
      workspaceId,
      userId
    );

    if (
      WORKSPACE_ROLE_RANK[membership.role] <
      WORKSPACE_ROLE_RANK[minRole]
    ) {
      throw new ForbiddenException(
        "Insufficient workspace permissions"
      );
    }

    return membership;
  }

  async create(
    userId: string,
    dto: CreateWorkspaceDto
  ) {
    const workspace = await this.workspaceModel.create({
      name: dto.name,
      description: dto.description,
      ownerId: new Types.ObjectId(userId),
    });

    await this.memberModel.create({
      workspaceId: workspace._id,
      userId: new Types.ObjectId(userId),
      role: WorkspaceRole.OWNER,
    });

    return this.formatWorkspace(
      workspace,
      WorkspaceRole.OWNER
    );
  }

  async findUserWorkspaces(userId: string) {
    const memberships = await this.memberModel
      .find({
        userId: new Types.ObjectId(userId),
      })
      .populate("workspaceId");

    return memberships
      .filter((m) => m.workspaceId)
      .map((m) => {
        const workspace =
          m.workspaceId as unknown as WorkspaceDocument;

        return this.formatWorkspace(
          workspace,
          m.role
        );
      });
  }

  async findOne(
    workspaceId: string,
    userId: string
  ) {
    const membership = await this.requireMember(
      workspaceId,
      userId
    );

    const workspace =
      await this.workspaceModel.findById(
        workspaceId
      );

    if (!workspace) {
      throw new NotFoundException(
        "Workspace not found"
      );
    }

    return this.formatWorkspace(
      workspace,
      membership.role
    );
  }

  async remove(
    workspaceId: string,
    userId: string
  ) {
    await this.requireMinRole(
      workspaceId,
      userId,
      WorkspaceRole.OWNER
    );

    await this.memberModel.deleteMany({
      workspaceId: new Types.ObjectId(workspaceId),
    });

    await this.inviteModel.deleteMany({
      workspaceId: new Types.ObjectId(workspaceId),
    });

    await this.workspaceModel.findByIdAndDelete(
      workspaceId
    );

    return { deleted: true };
  }

  async listMembers(
    workspaceId: string,
    userId: string
  ) {
    await this.requireMember(workspaceId, userId);

    const members = await this.memberModel
      .find({
        workspaceId: new Types.ObjectId(workspaceId),
      })
      .populate("userId", "name email");

    return members.map((m) => ({
      _id: m._id,
      role: m.role,
      user: m.userId,
      createdAt: m.get("createdAt"),
    }));
  }

  async updateMemberRole(
    workspaceId: string,
    actorId: string,
    memberId: string,
    role: WorkspaceRole
  ) {
    await this.requireMinRole(
      workspaceId,
      actorId,
      WorkspaceRole.OWNER
    );

    const member =
      await this.memberModel.findOne({
        _id: memberId,
        workspaceId: new Types.ObjectId(workspaceId),
      });

    if (!member) {
      throw new NotFoundException("Member not found");
    }

    if (member.role === WorkspaceRole.OWNER) {
      throw new BadRequestException(
        "Cannot change owner role"
      );
    }

    member.role = role;
    await member.save();

    return member;
  }

  async removeMember(
    workspaceId: string,
    actorId: string,
    memberId: string
  ) {
    await this.requireMinRole(
      workspaceId,
      actorId,
      WorkspaceRole.ADMIN
    );

    const member =
      await this.memberModel.findOne({
        _id: memberId,
        workspaceId: new Types.ObjectId(workspaceId),
      });

    if (!member) {
      throw new NotFoundException("Member not found");
    }

    if (member.role === WorkspaceRole.OWNER) {
      throw new BadRequestException(
        "Cannot remove workspace owner"
      );
    }

    const actorMembership =
      await this.getMembership(
        workspaceId,
        actorId
      );

    if (
      member.role === WorkspaceRole.ADMIN &&
      actorMembership?.role !== WorkspaceRole.OWNER
    ) {
      throw new ForbiddenException(
        "Only owner can remove admins"
      );
    }

    await member.deleteOne();

    return { removed: true };
  }

  async inviteMember(
    workspaceId: string,
    inviterId: string,
    dto: InviteMemberDto
  ) {
    await this.requireMinRole(
      workspaceId,
      inviterId,
      WorkspaceRole.ADMIN
    );

    const email = dto.email.toLowerCase().trim();
    const role = dto.role || WorkspaceRole.MEMBER;

    if (role === WorkspaceRole.OWNER) {
      throw new BadRequestException(
        "Cannot invite as owner"
      );
    }

    const existingUser =
      await this.usersService.findByEmail(email);

    if (existingUser) {
      const existingMember =
        await this.memberModel.findOne({
          workspaceId: new Types.ObjectId(workspaceId),
          userId: existingUser._id,
        });

      if (existingMember) {
        throw new BadRequestException(
          "User is already a member"
        );
      }
    }

    const pendingInvite =
      await this.inviteModel.findOne({
        workspaceId: new Types.ObjectId(workspaceId),
        email,
        status: InviteStatus.PENDING,
      });

    if (pendingInvite) {
      throw new BadRequestException(
        "Invite already pending for this email"
      );
    }

    const invite = await this.inviteModel.create({
      workspaceId: new Types.ObjectId(workspaceId),
      email,
      role,
      invitedBy: new Types.ObjectId(inviterId),
      status: InviteStatus.PENDING,
      token: randomUUID(),
    });

    const workspace =
      await this.workspaceModel.findById(
        workspaceId
      );

    return {
      ...invite.toObject(),
      workspaceName: workspace?.name,
    };
  }

  async listWorkspaceInvites(
    workspaceId: string,
    userId: string
  ) {
    await this.requireMinRole(
      workspaceId,
      userId,
      WorkspaceRole.ADMIN
    );

    return this.inviteModel
      .find({
        workspaceId: new Types.ObjectId(workspaceId),
        status: InviteStatus.PENDING,
      })
      .sort({ createdAt: -1 });
  }

  async listMyPendingInvites(userId: string) {
    const user = await this.usersService.findById(
      userId
    );

    if (!user) {
      return [];
    }

    return this.inviteModel
      .find({
        email: user.email.toLowerCase(),
        status: InviteStatus.PENDING,
      })
      .populate("workspaceId", "name description")
      .sort({ createdAt: -1 });
  }

  async acceptInvite(
    userId: string,
    token: string
  ) {
    const user = await this.usersService.findById(
      userId
    );

    if (!user) {
      throw new NotFoundException("User not found");
    }

    const invite = await this.inviteModel.findOne({
      token,
      status: InviteStatus.PENDING,
    });

    if (!invite) {
      throw new NotFoundException(
        "Invite not found or already used"
      );
    }

    if (
      invite.email !== user.email.toLowerCase()
    ) {
      throw new ForbiddenException(
        "This invite was sent to a different email"
      );
    }

    const existingMember =
      await this.memberModel.findOne({
        workspaceId: invite.workspaceId,
        userId: new Types.ObjectId(userId),
      });

    if (!existingMember) {
      await this.memberModel.create({
        workspaceId: invite.workspaceId,
        userId: new Types.ObjectId(userId),
        role: invite.role,
      });
    }

    invite.status = InviteStatus.ACCEPTED;
    await invite.save();

    const workspace =
      await this.workspaceModel.findById(
        invite.workspaceId
      );

    return {
      workspace: this.formatWorkspace(
        workspace!,
        invite.role
      ),
      inviteId: invite._id,
    };
  }

  private formatWorkspace(
    workspace: WorkspaceDocument,
    role: WorkspaceRole
  ) {
    return {
      _id: workspace._id,
      name: workspace.name,
      description: workspace.description,
      ownerId: workspace.ownerId,
      role,
      createdAt: workspace.get("createdAt"),
      updatedAt: workspace.get("updatedAt"),
    };
  }
}
