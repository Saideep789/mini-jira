import {
  BadRequestException,
  createParamDecorator,
  ExecutionContext,
} from "@nestjs/common";

export const WorkspaceId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const workspaceId =
      request.headers["x-workspace-id"];

    if (!workspaceId || typeof workspaceId !== "string") {
      throw new BadRequestException(
        "X-Workspace-Id header is required"
      );
    }

    return workspaceId;
  }
);
