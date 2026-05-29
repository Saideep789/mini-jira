import { IsArray, IsEnum, IsOptional, IsString, MinLength } from "class-validator";
import { TASK_PRIORITIES, TASK_STATUSES } from "../schemas/task.schema";

export class UpdateTaskDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(TASK_STATUSES)
  status?: string;

  @IsOptional()
  @IsEnum(TASK_PRIORITIES)
  priority?: string;

  @IsOptional()
  @IsString()
  dueDate?: string;

  @IsOptional()
  @IsString()
  assigneeName?: string;

  @IsOptional()
  @IsString()
  assigneeId?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}
