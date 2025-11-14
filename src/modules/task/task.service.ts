import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ObjectId } from "mongodb";
import { Task } from "./entities/task.entity";
import {
  CreateTaskDto,
  UpdateTaskDto,
  AssignTaskDto,
  UpdateTaskStatusDto,
} from "./dto/task.dto";
import {
  PaginationDto,
  PaginatedResult,
  PaginationHelper,
} from "../../common/dto/pagination.dto";
import { TeamService } from "../team/team.service";

@Injectable()
export class TaskService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
    private readonly teamService: TeamService
  ) {}

  async create(createTaskDto: CreateTaskDto): Promise<Task> {
    const taskData = {
      ...createTaskDto,
      dueDate: new Date(createTaskDto.dueDate),
    };

    if (createTaskDto.assigneeId) {
      const member = await this.teamService.findMemberById(
        createTaskDto.assigneeId
      );
      if (!member) {
        throw new BadRequestException("Assignee not found in any team");
      }

      const task = this.taskRepository.create({
        ...taskData,
        assigneeName: member.name,
      });
      return this.taskRepository.save(task);
    }

    const task = this.taskRepository.create(taskData);
    return this.taskRepository.save(task);
  }

  async findAll(paginationDto: PaginationDto): Promise<PaginatedResult<Task>> {
    const page = paginationDto.page ?? 1;
    const limit = paginationDto.limit ?? 10;
    const skip = (page - 1) * limit;

    const [tasks, total] = await this.taskRepository.findAndCount({
      skip,
      take: limit,
      order: { createdAt: "DESC" },
    });

    return PaginationHelper.paginate(tasks, total, page, limit);
  }

  async findAllWithAssignee(
    paginationDto: PaginationDto
  ): Promise<any[]> {
    const tasks = await this.taskRepository.find({
      where: {
        assigneeId: { $ne: null } as unknown as string,
      },
      order: { createdAt: "DESC" },
    });

    const groupedByAssignee = new Map<string, { assigneeId: string; assigneeName: string; task: any[] }>();

    for (const task of tasks) {
      if (task.assigneeId && task.assigneeName) {
        if (!groupedByAssignee.has(task.assigneeId)) {
          groupedByAssignee.set(task.assigneeId, {
            assigneeId: task.assigneeId,
            assigneeName: task.assigneeName,
            task: [],
          });
        }
        
        const assigneeGroup = groupedByAssignee.get(task.assigneeId)!;
        const { assigneeId: _, assigneeName: __, ...taskWithoutAssignee } = task;
        assigneeGroup.task.push(taskWithoutAssignee);
      }
    }

    return Array.from(groupedByAssignee.values());
  }

  async findOne(id: string): Promise<Task> {
    if (!ObjectId.isValid(id)) {
      throw new BadRequestException("Invalid task ID");
    }

    const task = await this.taskRepository.findOne({
      where: { _id: new ObjectId(id) } as unknown as Partial<Task>,
    });

    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }

    return task;
  }

  async update(id: string, updateTaskDto: UpdateTaskDto): Promise<Task> {
    const task = await this.findOne(id);

    if (updateTaskDto.dueDate) {
      updateTaskDto.dueDate = new Date(updateTaskDto.dueDate) as any;
    }

    if (updateTaskDto.assigneeId) {
      const member = await this.teamService.findMemberById(
        updateTaskDto.assigneeId
      );
      if (!member) {
        throw new BadRequestException("Assignee not found in any team");
      }
      task.assigneeName = member.name;
    }

    Object.assign(task, updateTaskDto);
    return this.taskRepository.save(task);
  }

  async assignTask(id: string, assignTaskDto: AssignTaskDto): Promise<Task> {
    const task = await this.findOne(id);

    const member = await this.teamService.findMemberById(
      assignTaskDto.assigneeId
    );
    if (!member) {
      throw new BadRequestException("Team member not found");
    }

    task.assigneeId = assignTaskDto.assigneeId;
    task.assigneeName = member.name;

    return this.taskRepository.save(task);
  }

  async updateStatus(
    id: string,
    updateStatusDto: UpdateTaskStatusDto
  ): Promise<Task> {
    const task = await this.findOne(id);
    task.status = updateStatusDto.status;
    return this.taskRepository.save(task);
  }

  async remove(id: string): Promise<void> {
    const task = await this.findOne(id);
    await this.taskRepository.remove(task);
  }
}
