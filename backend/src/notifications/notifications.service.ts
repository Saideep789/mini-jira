import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { Notification, NotificationDocument, NotificationType } from "./schemas/notification.schema";

export interface CreateNotificationInput {
  userId: string;
  workspaceId?: string;
  taskId?: string;
  type: NotificationType;
  title: string;
  body?: string;
}

@Injectable()
export class NotificationsService {
  constructor(
    @InjectModel(Notification.name)
    private notificationModel: Model<NotificationDocument>,
  ) {}

  async create(input: CreateNotificationInput): Promise<void> {
    const doc: Partial<Notification> = {
      userId: new Types.ObjectId(input.userId),
      type:   input.type,
      title:  input.title,
      body:   input.body,
    };
    if (input.workspaceId) doc.workspaceId = new Types.ObjectId(input.workspaceId);
    if (input.taskId)      doc.taskId      = new Types.ObjectId(input.taskId);
    await this.notificationModel.create(doc);
  }

  async getMyNotifications(userId: string, limit = 30) {
    return this.notificationModel
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
  }

  async getUnreadCount(userId: string): Promise<number> {
    return this.notificationModel.countDocuments({
      userId: new Types.ObjectId(userId),
      read: false,
    });
  }

  async markRead(notificationId: string, userId: string) {
    await this.notificationModel.updateOne(
      { _id: notificationId, userId: new Types.ObjectId(userId) },
      { read: true },
    );
    return { ok: true };
  }

  async markAllRead(userId: string) {
    await this.notificationModel.updateMany(
      { userId: new Types.ObjectId(userId), read: false },
      { read: true },
    );
    return { ok: true };
  }
}
