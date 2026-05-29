import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { MongooseModule } from "@nestjs/mongoose";
import { getMongoUri } from "./config/database.config";

import { AuthModule } from "./auth/auth.module";
import { UsersModule } from "./users/users.module";
import { WorkspacesModule } from "./workspaces/workspaces.module";
import { TasksModule } from "./tasks/tasks.module";
import { ActivitiesModule } from "./activities/activities.module";
import { CommentsModule } from "./comments/comments.module";
import { NotificationsModule } from "./notifications/notifications.module";
import { AiModule } from "./ai/ai.module";
import { GatewayModule } from "./gateway/gateway.module";
import { MailModule } from "./mail/mail.module";
import { HealthModule } from "./health/health.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    MongooseModule.forRootAsync({
  inject: [ConfigService],
  useFactory: (configService: ConfigService) => ({
    uri: getMongoUri(configService),
  }),
}),

    AuthModule,
    UsersModule,
    WorkspacesModule,
    TasksModule,
    ActivitiesModule,
    CommentsModule,
    NotificationsModule,
    AiModule,
    GatewayModule,
    MailModule,
    HealthModule,
  ],
})
export class AppModule {}
