import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsOptional,
  IsDateString,
  MinLength,
  MaxLength,
} from "class-validator";
import { Type } from "class-transformer";
import { TaskStatus } from "../entities/task.entity";

export class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(1000)
  description: string;

  @IsDateString({}, { message: "dueDate must be a valid date string (e.g., 2025-12-12)" })
  @IsNotEmpty()
  @Type(() => String)
  dueDate: string;

  @IsString()
  @IsOptional()
  assigneeId?: string;

  @IsEnum(TaskStatus)
  @IsOptional()
  status?: TaskStatus;
}

export class UpdateTaskDto {
  @IsString()
  @IsOptional()
  @MinLength(10)
  @MaxLength(1000)
  description?: string;

  @IsDateString({}, { message: "dueDate must be a valid date string (e.g., 2025-12-12)" })
  @IsOptional()
  @Type(() => String)
  dueDate?: string;

  @IsString()
  @IsOptional()
  assigneeId?: string;

  @IsEnum(TaskStatus)
  @IsOptional()
  status?: TaskStatus;
}

export class AssignTaskDto {
  @IsString()
  @IsNotEmpty()
  assigneeId: string;
}

export class UpdateTaskStatusDto {
  @IsEnum(TaskStatus)
  @IsNotEmpty()
  status: TaskStatus;
}
