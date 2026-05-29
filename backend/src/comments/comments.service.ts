import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { Comment, CommentDocument } from "./schemas/comment.schema";
import { CreateCommentDto } from "./dto/create-comment.dto";
import { ActivitiesService } from "../activities/activities.service";

@Injectable()
export class CommentsService {
  constructor(
    @InjectModel(Comment.name)
    private commentModel: Model<CommentDocument>,
    private activitiesService: ActivitiesService,
  ) {}

  async addComment(
    taskId: string,
    workspaceId: string,
    userId: string,
    userName: string,
    dto: CreateCommentDto,
  ) {
    const comment = await this.commentModel.create({
      taskId:      new Types.ObjectId(taskId),
      workspaceId: new Types.ObjectId(workspaceId),
      userId:      new Types.ObjectId(userId),
      userName,
      content:     dto.content,
      mentions:    (dto.mentions || []).map(id => new Types.ObjectId(id)),
    });

    // Log activity
    await this.activitiesService.log({
      workspaceId,
      taskId,
      userId,
      userName,
      action: "comment.added",
      meta: { preview: dto.content.slice(0, 80) },
    });

    return comment;
  }

  async getTaskComments(taskId: string) {
    return this.commentModel
      .find({ taskId: new Types.ObjectId(taskId) })
      .sort({ createdAt: 1 })
      .lean();
  }

  async deleteComment(commentId: string, userId: string, workspaceId: string) {
    const comment = await this.commentModel.findById(commentId);
    if (!comment) throw new NotFoundException("Comment not found");
    if (comment.userId.toString() !== userId)
      throw new ForbiddenException("Only the comment author can delete it");

    await comment.deleteOne();
    return { deleted: true };
  }
}
