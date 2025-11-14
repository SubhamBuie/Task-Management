import {
  Entity,
  ObjectIdColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";
import { ObjectId } from "mongodb";

export enum TaskStatus {
  TODO = "TODO",
  IN_PROGRESS = "IN_PROGRESS",
  REVIEW = "REVIEW",
  DONE = "DONE",
}

@Entity("tasks")
export class Task {
  @ObjectIdColumn()
  _id: ObjectId;

  @Column()
  description: string;

  @Column({ type: "date" })
  dueDate: Date;

  @Column({ nullable: true })
  assigneeId: string;

  @Column({ nullable: true })
  assigneeName: string;

  @Column({ type: "enum", enum: TaskStatus, default: TaskStatus.TODO })
  status: TaskStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  get id(): string {
    return this._id.toString();
  }
}
