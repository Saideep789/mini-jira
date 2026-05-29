import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { GetUser } from "../common/decorators/get-user.decorator";
import { WorkspaceId } from "../common/decorators/workspace-id.decorator";
import { WorkspacesService } from "../workspaces/workspaces.service";
import { ActivitiesService } from "./activities.service";

@UseGuards(JwtAuthGuard)
@Controller("activities")
export class ActivitiesController {
  constructor(
    private activitiesService: ActivitiesService,
    private workspacesService: WorkspacesService,
  ) {}

  /** GET /activities — workspace-level activity feed */
  @Get()
  async getWorkspaceActivities(
    @GetUser() user: { userId: string },
    @WorkspaceId() workspaceId: string,
    @Query("limit") limit?: string,
  ) {
    await this.workspacesService.requireMember(workspaceId, user.userId);
    return this.activitiesService.getWorkspaceActivities(workspaceId, limit ? Number(limit) : 50);
  }

  /** GET /activities/task/:taskId — task-level activity feed */
  @Get("task/:taskId")
  async getTaskActivities(
    @GetUser() user: { userId: string },
    @WorkspaceId() workspaceId: string,
    @Param("taskId") taskId: string,
  ) {
    await this.workspacesService.requireMember(workspaceId, user.userId);
    return this.activitiesService.getTaskActivities(taskId);
  }
}
