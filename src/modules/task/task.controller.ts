import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { TaskService } from "./task.service";
import {
  CreateTaskDto,
  UpdateTaskDto,
  AssignTaskDto,
  UpdateTaskStatusDto,
} from "./dto/task.dto";
import { PaginationDto } from "../../common/dto/pagination.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";

@Controller("tasks")
@UseGuards(JwtAuthGuard)
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createTaskDto: CreateTaskDto) {
    return this.taskService.create(createTaskDto);
  }

  @Get("with-assignee")
  findAllWithAssignee(@Query() paginationDto: PaginationDto) {
    return this.taskService.findAllWithAssignee(paginationDto);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() updateTaskDto: UpdateTaskDto) {
    return this.taskService.update(id, updateTaskDto);
  }

  @Patch(":id/assign")
  assignTask(@Param("id") id: string, @Body() assignTaskDto: AssignTaskDto) {
    return this.taskService.assignTask(id, assignTaskDto);
  }

  @Patch(":id/status")
  updateStatus(
    @Param("id") id: string,
    @Body() updateStatusDto: UpdateTaskStatusDto
  ) {
    return this.taskService.updateStatus(id, updateStatusDto);
  }
}
