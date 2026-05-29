import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { GetUser } from "../common/decorators/get-user.decorator";
import { WorkspaceId } from "../common/decorators/workspace-id.decorator";
import { CreateTaskDto } from "./dto/create-task.dto";
import { UpdateTaskDto } from "./dto/update-task.dto";
import { TasksService } from "./tasks.service";

@UseGuards(JwtAuthGuard)
@Controller("tasks")
export class TasksController {
  constructor(private tasksService: TasksService) {}

  @Post()
  create(
    @GetUser() user: { userId: string },
    @WorkspaceId() workspaceId: string,
    @Body() body: CreateTaskDto,
  ) {
    return this.tasksService.create(user.userId, workspaceId, body);
  }

  @Get()
  findAll(
    @GetUser() user: { userId: string },
    @WorkspaceId() workspaceId: string,
    @Query("search")       search?: string,
    @Query("priority")     priority?: string,
    @Query("status")       status?: string,
    @Query("assigneeName") assigneeName?: string,
    @Query("dueBefore")    dueBefore?: string,
    @Query("dueAfter")     dueAfter?: string,
    @Query("overdue")      overdue?: string,
  ) {
    return this.tasksService.findAll(user.userId, workspaceId, {
      search, priority, status, assigneeName, dueBefore, dueAfter,
      overdue: overdue === "true",
    });
  }

  @Get(":id")
  findOne(
    @GetUser() user: { userId: string },
    @WorkspaceId() workspaceId: string,
    @Param("id") id: string,
  ) {
    return this.tasksService.findOne(id, user.userId, workspaceId);
  }

  @Patch(":id")
  update(
    @GetUser() user: { userId: string },
    @WorkspaceId() workspaceId: string,
    @Param("id") id: string,
    @Body() body: UpdateTaskDto,
  ) {
    return this.tasksService.update(id, user.userId, workspaceId, body);
  }

  @Delete(":id")
  remove(
    @GetUser() user: { userId: string },
    @WorkspaceId() workspaceId: string,
    @Param("id") id: string,
  ) {
    return this.tasksService.remove(id, user.userId, workspaceId);
  }
}
