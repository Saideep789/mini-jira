import { Body, Controller, Delete, Get, Param, Post, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { GetUser } from "../common/decorators/get-user.decorator";
import { WorkspaceId } from "../common/decorators/workspace-id.decorator";
import { WorkspacesService } from "../workspaces/workspaces.service";
import { CommentsService } from "./comments.service";
import { CreateCommentDto } from "./dto/create-comment.dto";
import { UsersService } from "../users/users.service";

@UseGuards(JwtAuthGuard)
@Controller("tasks/:taskId/comments")
export class CommentsController {
  constructor(
    private commentsService: CommentsService,
    private workspacesService: WorkspacesService,
    private usersService: UsersService,
  ) {}

  @Post()
  async addComment(
    @GetUser() user: { userId: string },
    @WorkspaceId() workspaceId: string,
    @Param("taskId") taskId: string,
    @Body() dto: CreateCommentDto,
  ) {
    await this.workspacesService.requireMember(workspaceId, user.userId);
    const currentUser = await this.usersService.findById(user.userId);
    const userName = currentUser?.name || "Unknown";
    return this.commentsService.addComment(taskId, workspaceId, user.userId, userName, dto);
  }

  @Get()
  async getComments(
    @GetUser() user: { userId: string },
    @WorkspaceId() workspaceId: string,
    @Param("taskId") taskId: string,
  ) {
    await this.workspacesService.requireMember(workspaceId, user.userId);
    return this.commentsService.getTaskComments(taskId);
  }

  @Delete(":commentId")
  async deleteComment(
    @GetUser() user: { userId: string },
    @WorkspaceId() workspaceId: string,
    @Param("commentId") commentId: string,
  ) {
    await this.workspacesService.requireMember(workspaceId, user.userId);
    return this.commentsService.deleteComment(commentId, user.userId, workspaceId);
  }
}
