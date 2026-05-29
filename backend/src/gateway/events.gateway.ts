import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { Logger } from "@nestjs/common";

/**
 * Real-time events gateway.
 *
 * Rooms strategy:
 *   - Each workspace gets a room: "workspace:{workspaceId}"
 *   - Each user gets a private room:  "user:{userId}"
 *
 * Clients join their workspace rooms after connecting.
 */
@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  },
  namespace: "/ws",
})
export class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(EventsGateway.name);

  // userId → Set<socketId> — used for presence tracking
  private onlineUsers = new Map<string, Set<string>>();

  handleConnection(client: Socket) {
    this.logger.debug(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.debug(`Client disconnected: ${client.id}`);
    const userId = client.data?.userId as string | undefined;
    if (userId) {
      const sockets = this.onlineUsers.get(userId);
      if (sockets) {
        sockets.delete(client.id);
        if (sockets.size === 0) {
          this.onlineUsers.delete(userId);
          // Notify presence change
          this.server.emit("presence:offline", { userId });
        }
      }
    }
  }

  /** Client calls this after connecting to join workspace room + register presence */
  @SubscribeMessage("join")
  handleJoin(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { workspaceId: string; userId: string },
  ) {
    const { workspaceId, userId } = data;

    client.join(`workspace:${workspaceId}`);
    client.data.userId = userId;

    if (!this.onlineUsers.has(userId)) this.onlineUsers.set(userId, new Set());
    this.onlineUsers.get(userId)!.add(client.id);

    client.join(`user:${userId}`);
    this.server.to(`workspace:${workspaceId}`).emit("presence:online", { userId });

    return { joined: workspaceId };
  }

  @SubscribeMessage("leave")
  handleLeave(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { workspaceId: string },
  ) {
    client.leave(`workspace:${data.workspaceId}`);
  }

  // ─── Emit helpers (called by other services) ────────────────────────────

  emitToWorkspace(workspaceId: string, event: string, payload: unknown) {
    this.server.to(`workspace:${workspaceId}`).emit(event, payload);
  }

  emitToUser(userId: string, event: string, payload: unknown) {
    this.server.to(`user:${userId}`).emit(event, payload);
  }

  getOnlineUserIds(workspaceId: string): string[] {
    return [...this.onlineUsers.keys()];
  }
}
