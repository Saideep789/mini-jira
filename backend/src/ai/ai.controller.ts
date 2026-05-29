import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { AiService } from "./ai.service";
import {
  BreakIntoSubtasksDto,
  GenerateDescriptionDto,
  ImproveTitleDto,
  SprintSummaryDto,
  SuggestPriorityDto,
} from "./dto/ai.dto";

@UseGuards(JwtAuthGuard)
@Controller("ai")
export class AiController {
  constructor(private aiService: AiService) {}

  @Post("generate-description")
  generateDescription(@Body() dto: GenerateDescriptionDto) {
    return this.aiService.generateDescription(dto.title, dto.context);
  }

  @Post("suggest-priority")
  suggestPriority(@Body() dto: SuggestPriorityDto) {
    return this.aiService.suggestPriority(dto.title, dto.description);
  }

  @Post("subtasks")
  breakIntoSubtasks(@Body() dto: BreakIntoSubtasksDto) {
    return this.aiService.breakIntoSubtasks(dto.title, dto.description);
  }

  @Post("improve-title")
  improveTitle(@Body() dto: ImproveTitleDto) {
    return this.aiService.improveTitle(dto.title);
  }

  @Post("sprint-summary")
  sprintSummary(@Body() dto: SprintSummaryDto) {
    return this.aiService.sprintSummary(dto.taskTitles);
  }
}
