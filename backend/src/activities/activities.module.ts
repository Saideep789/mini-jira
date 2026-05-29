import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Activity, ActivitySchema } from "./schemas/activity.schema";
import { ActivitiesService } from "./activities.service";
import { ActivitiesController } from "./activities.controller";
import { WorkspacesModule } from "../workspaces/workspaces.module";

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Activity.name, schema: ActivitySchema }]),
    WorkspacesModule,
  ],
  providers: [ActivitiesService],
  controllers: [ActivitiesController],
  exports: [ActivitiesService],
})
export class ActivitiesModule {}
