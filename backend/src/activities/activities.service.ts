import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { Activity, ActivityAction, ActivityDocument } from "./schemas/activity.schema";

export interface LogActivityInput {
  workspaceId: string;
  taskId?: string;
  userId: string;
  userName: string;
  action: ActivityAction;
  meta?: Record<string, unknown>;
}

@Injectable()
export class ActivitiesService {
  constructor(
    @InjectModel(Activity.name)
    private activityModel: Model<ActivityDocument>,
  ) {}

  async log(input: LogActivityInput): Promise<void> {
    const doc: Partial<Activity> = {
      workspaceId: new Types.ObjectId(input.workspaceId),
      userId:      new Types.ObjectId(input.userId),
      userName:    input.userName,
      action:      input.action,
      meta:        input.meta || {},
    };
    if (input.taskId) doc.taskId = new Types.ObjectId(input.taskId);
    await this.activityModel.create(doc);
  }

  async getWorkspaceActivities(workspaceId: string, limit = 50) {
    return this.activityModel
      .find({ workspaceId: new Types.ObjectId(workspaceId) })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
  }

  async getTaskActivities(taskId: string) {
    return this.activityModel
      .find({ taskId: new Types.ObjectId(taskId) })
      .sort({ createdAt: -1 })
      .lean();
  }
}
