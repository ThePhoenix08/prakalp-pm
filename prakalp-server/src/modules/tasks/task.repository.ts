import type { Prisma } from "@prisma/client";
import { prisma } from "../../config/database.ts";
import type { CreateTaskInput, UpdateTaskInput } from "./task.schema.ts";
import { mapUpdateTaskInput } from "./task.mapper.ts";

export class TasksRepository {

  create(data: CreateTaskInput) {
    return prisma.task.create({ data });
  }

  findById(id: string) {
    return prisma.task.findUnique({
      where: { id },
      include: {
        assignedTo: { select: { id: true } },
        project: { include: { members: { select: { userId: true } } } },
      }
    });
  }

  findAll(filters: Prisma.TaskWhereInput) {
    return prisma.task.findMany({
      where: filters,
      include: {
        assignedTo: true,
        project: true
      }
    });
  }

  update(id: string, input: UpdateTaskInput) {
    return prisma.task.update({
      where: { id },
      data: mapUpdateTaskInput(input)
    });
  }

  delete(id: string) {
    return prisma.task.delete({
      where: { id }
    });
  }
}