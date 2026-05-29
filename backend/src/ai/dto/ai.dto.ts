import { IsArray, IsOptional, IsString } from "class-validator";

export class GenerateDescriptionDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  context?: string;
}

export class SuggestPriorityDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class BreakIntoSubtasksDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class ImproveTitleDto {
  @IsString()
  title: string;
}

export class SprintSummaryDto {
  @IsArray()
  @IsString({ each: true })
  taskTitles: string[];
}
