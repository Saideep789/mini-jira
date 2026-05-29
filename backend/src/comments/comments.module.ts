import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Comment, CommentSchema } from "./schemas/comment.schema";
import { CommentsService } from "./comments.service";
import { CommentsController } from "./comments.controller";
import { ActivitiesModule } from "../activities/activities.module";
import { WorkspacesModule } from "../workspaces/workspaces.module";
import { UsersModule } from "../users/users.module";

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Comment.name, schema: CommentSchema }]),
    ActivitiesModule,
    WorkspacesModule,
    UsersModule,
  ],
  providers: [CommentsService],
  controllers: [CommentsController],
  exports: [CommentsService],
})
export class CommentsModule {}
