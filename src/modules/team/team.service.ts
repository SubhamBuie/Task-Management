import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ObjectId } from "mongodb";
import { Team, TeamMember } from "./entities/team.entity";
import {
  CreateTeamDto,
  UpdateTeamDto,
  AddTeamMemberDto,
  RemoveTeamMemberDto,
} from "./dto/team.dto";
import {
  PaginationDto,
  PaginatedResult,
  PaginationHelper,
} from "../../common/dto/pagination.dto";
import { v4 as uuidv4 } from "uuid";

@Injectable()
export class TeamService {
  constructor(
    @InjectRepository(Team)
    private readonly teamRepository: Repository<Team>
  ) {}

  async create(createTeamDto: CreateTeamDto): Promise<Team> {
    const members: TeamMember[] = [];

    if (createTeamDto.members && createTeamDto.members.length > 0) {
      for (const memberDto of createTeamDto.members) {
        members.push({
          id: uuidv4(),
          name: memberDto.name,
          email: memberDto.email,
          role: memberDto.role,
          joinedAt: new Date(),
        });
      }
    }

    const team = this.teamRepository.create({
      ...createTeamDto,
      members,
    });

    return this.teamRepository.save(team);
  }

  async findAll(paginationDto: PaginationDto): Promise<PaginatedResult<Team>> {
    const page = paginationDto.page ?? 1;
    const limit = paginationDto.limit ?? 10;
    const skip = (page - 1) * limit;

    const [teams, total] = await this.teamRepository.findAndCount({
      skip,
      take: limit,
      order: { createdAt: "DESC" },
    });

    return PaginationHelper.paginate(teams, total, page, limit);
  }

  async findOne(id: string): Promise<Team> {
    if (!ObjectId.isValid(id)) {
      throw new BadRequestException("Invalid team ID");
    }

    const team = await this.teamRepository.findOne({
      where: { _id: new ObjectId(id) } as unknown as Partial<Team>,
    });

    if (!team) {
      throw new NotFoundException(`Team with ID ${id} not found`);
    }

    return team;
  }

  async update(id: string, updateTeamDto: UpdateTeamDto): Promise<Team> {
    const team = await this.findOne(id);
    Object.assign(team, updateTeamDto);
    return await this.teamRepository.save(team);
  }

  async addMember(id: string, addMemberDto: AddTeamMemberDto): Promise<Team> {
    const team = await this.findOne(id);

    const existingMember = team.members.find(
      (m) => m.email === addMemberDto.email
    );
    if (existingMember) {
      throw new BadRequestException(
        "Member with this email already exists in the team"
      );
    }

    const newMember: TeamMember = {
      id: uuidv4(),
      name: addMemberDto.name,
      email: addMemberDto.email,
      role: addMemberDto.role,
      joinedAt: new Date(),
    };

    team.members.push(newMember);
    return this.teamRepository.save(team);
  }

  async removeMember(
    id: string,
    removeMemberDto: RemoveTeamMemberDto
  ): Promise<Team> {
    const team = await this.findOne(id);

    const memberIndex = team.members.findIndex(
      (m) => m.id === removeMemberDto.memberId
    );

    if (memberIndex === -1) {
      throw new NotFoundException("Member not found in this team");
    }

    team.members.splice(memberIndex, 1);
    return this.teamRepository.save(team);
  }

  async remove(id: string): Promise<void> {
    const team = await this.findOne(id);
    await this.teamRepository.remove(team);
  }

  async findMemberById(memberId: string): Promise<TeamMember | null> {
    if (!memberId) {
      return null;
    }

    const teams = await this.teamRepository.find();

    for (const team of teams) {
      const member = team.members.find((m) => m.id === memberId);
      if (member) {
        return member;
      }
    }

    return null;
  }

  async getTeamMembers(teamId: string): Promise<TeamMember[]> {
    const team = await this.findOne(teamId);
    return team.members;
  }
}
