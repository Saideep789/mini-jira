import { Controller, Get, Param, Patch, Query, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { GetUser } from "../common/decorators/get-user.decorator";
import { NotificationsService } from "./notifications.service";

@UseGuards(JwtAuthGuard)
@Controller("notifications")
export class NotificationsController {
  constructor(private notificationsService: NotificationsService) {}

  @Get("me")
  async getMyNotifications(
    @GetUser() user: { userId: string },
    @Query("limit") limit?: string,
  ) {
    return this.notificationsService.getMyNotifications(user.userId, limit ? Number(limit) : 30);
  }

  @Get("unread-count")
  async getUnreadCount(@GetUser() user: { userId: string }) {
    const count = await this.notificationsService.getUnreadCount(user.userId);
    return { count };
  }

  @Patch(":id/read")
  async markRead(
    @GetUser() user: { userId: string },
    @Param("id") id: string,
  ) {
    return this.notificationsService.markRead(id, user.userId);
  }

  @Patch("read-all")
  async markAllRead(@GetUser() user: { userId: string }) {
    return this.notificationsService.markAllRead(user.userId);
  }
}
