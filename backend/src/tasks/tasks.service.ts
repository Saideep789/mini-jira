import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { WORKSPACE_ROLE_RANK, WorkspaceRole } from "../workspaces/enums/workspace-role.enum";
import { WorkspacesService } from "../workspaces/workspaces.service";
import { ActivitiesService } from "../activities/activities.service";
import { UsersService } from "../users/users.service";
import { CreateTaskDto } from "./dto/create-task.dto";
import { UpdateTaskDto } from "./dto/update-task.dto";
import { Task, TaskDocument } from "./schemas/task.schema";

export interface TaskFilters {
  search?: string;
  priority?: string;
  status?: string;
  assigneeName?: string;
  dueBefore?: string;
  dueAfter?: string;
  overdue?: boolean;
}

@Injectable()
export class TasksService {
  constructor(
    @InjectModel(Task.name)
    private taskModel: Model<TaskDocument>,
    private workspacesService: WorkspacesService,
    private activitiesService: ActivitiesService,
    private usersService: UsersService,
  ) {}

  private wsFilter(workspaceId: string) {
    return { workspaceId: new Types.ObjectId(workspaceId) };
  }

  private toPayload(data: CreateTaskDto | UpdateTaskDto): Partial<Task> {
    const { dueDate, assigneeId, ...rest } = data as CreateTaskDto;
    const payload: Partial<Task> = { ...(rest as Partial<Task>) };
    if (dueDate) payload.dueDate = new Date(dueDate);
    if (assigneeId) payload.assigneeId = new Types.ObjectId(assigneeId);
    return payload;
  }

  async create(userId: string, workspaceId: string, data: CreateTaskDto) {
    await this.workspacesService.requireMember(workspaceId, userId);

    const task = await this.taskModel.create({
      ...this.toPayload(data),
      userId:      new Types.ObjectId(userId),
      workspaceId: new Types.ObjectId(workspaceId),
    });

    const user = await this.usersService.findById(userId);
    await this.activitiesService.log({
      workspaceId,
      taskId:   task._id.toString(),
      userId,
      userName: user?.name || "Unknown",
      action:   "task.created",
      meta:     { title: task.title, priority: task.priority, status: task.status },
    });

    return task;
  }

  async findAll(userId: string, workspaceId: string, filters: TaskFilters = {}) {
    await this.workspacesService.requireMember(workspaceId, userId);

    const query: Record<string, unknown> = this.wsFilter(workspaceId);

    // Full-text search
    if (filters.search?.trim()) {
      const regex = new RegExp(filters.search.trim(), "i");
      query.$or = [{ title: regex }, { description: regex }, { assigneeName: regex }];
    }

    // Exact enum filters
    if (filters.priority) query.priority = filters.priority;
    if (filters.status)   query.status   = filters.status;
    if (filters.assigneeName) {
      query.assigneeName = new RegExp(filters.assigneeName.trim(), "i");
    }

    // Due date range
    if (filters.dueBefore || filters.dueAfter || filters.overdue) {
      const dateFilter: Record<string, Date> = {};
      if (filters.dueAfter)  dateFilter.$gte = new Date(filters.dueAfter);
      if (filters.dueBefore) dateFilter.$lte = new Date(filters.dueBefore);
      if (filters.overdue)   dateFilter.$lt  = new Date();
      query.dueDate = dateFilter;
    }

    return this.taskModel.find(query).sort({ createdAt: -1 });
  }

  async findOne(id: string, userId: string, workspaceId: string) {
    await this.workspacesService.requireMember(workspaceId, userId);

    const task = await this.taskModel.findOne({ _id: id, ...this.wsFilter(workspaceId) });
    if (!task) throw new NotFoundException("Task not found");
    return task;
  }

  async update(id: string, userId: string, workspaceId: string, data: UpdateTaskDto) {
    await this.workspacesService.requireMember(workspaceId, userId);

    const old = await this.taskModel.findOne({ _id: id, ...this.wsFilter(workspaceId) });
    if (!old) throw new NotFoundException("Task not found");

    const task = await this.taskModel.findOneAndUpdate(
      { _id: id, ...this.wsFilter(workspaceId) },
      this.toPayload(data),
      { new: true },
    );
    if (!task) throw new NotFoundException("Task not found");

    const user = await this.usersService.findById(userId);
    const userName = user?.name || "Unknown";

    // Detect status change (task.moved)
    if (data.status && data.status !== old.status) {
      await this.activitiesService.log({
        workspaceId, taskId: id, userId, userName,
        action: "task.moved",
        meta: { from: old.status, to: data.status, title: task.title },
      });
    } else {
      await this.activitiesService.log({
        workspaceId, taskId: id, userId, userName,
        action: "task.updated",
        meta: { title: task.title },
      });
    }

    return task;
  }

  async remove(id: string, userId: string, workspaceId: string) {
    const membership = await this.workspacesService.requireMember(workspaceId, userId);
    const task = await this.taskModel.findOne({ _id: id, ...this.wsFilter(workspaceId) });
    if (!task) throw new NotFoundException("Task not found");

    const isCreator   = task.userId.toString() === userId;
    const isAdminPlus = WORKSPACE_ROLE_RANK[membership.role] >= WORKSPACE_ROLE_RANK[WorkspaceRole.ADMIN];

    if (!isCreator && !isAdminPlus) {
      throw new ForbiddenException("Only task creator or workspace admin can delete");
    }

    const user = await this.usersService.findById(userId);
    await this.activitiesService.log({
      workspaceId, userId, userName: user?.name || "Unknown",
      action: "task.deleted",
      meta: { title: task.title },
    });

    await task.deleteOne();
    return { deleted: true };
  }
}
