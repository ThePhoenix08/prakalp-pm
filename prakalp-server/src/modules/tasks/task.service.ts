import { Prisma, Role } from "@prisma/client";
import { ProjectsRepository } from "../project/project.repository.ts";
import type { UserSlice } from "../project/project.types.ts";
import { TasksRepository } from "./task.repository.ts";
import { AppError } from "../../utils/errors/AppError.ts";
import { ActivityService } from "../activity/activity.service.ts";
import type { CreateTaskInput, TaskQuery, UpdateTaskInput } from "./task.schema.ts";

const repo = new TasksRepository();
const projectRepo = new ProjectsRepository();
const activityService = new ActivityService();

export class TaskService {
  async createTask(data: CreateTaskInput, user: UserSlice) {
    const allowedRoles: Role[] = [Role.ADMIN, Role.PROJECT_MANAGER];
    if (!allowedRoles.includes(user.role as Role)) {
      throw new AppError("Forbidden", 403, "NOT_ENOUGH_ACCESS");
    }

    const project = await projectRepo.findById(data.projectId);
    if (!project) {
      throw new AppError("Project not found", 404, "NOT_FOUND");
    }

    const isAllowed =
      user.role === Role.ADMIN ||
      project.createdById === user.id ||
      project.members.some(m => m.userId === user.id);
    if (!isAllowed) {
      throw new AppError("Forbidden", 403, "NOT_ENOUGH_ACCESS");
    }

    const task = await repo.create(data);

    await activityService.log({
      action: "TASK_CREATED",
      entity: "Task",
      entityId: task.id,
      userId: user.id,
      meta: {
        title: task.title
      }
    });

    return task;
  }

  async getTasks(query: TaskQuery, user: UserSlice) {
    const filters: Prisma.TaskWhereInput = {};

    if (query.projectId) {
      filters.projectId = query.projectId;
    }

    if (query.status) {
      filters.status = query.status;
    }

    if (query.priority) {
      filters.priority = query.priority;
    }

    if (query.assignedToId) {
      filters.assignedToId = query.assignedToId;
    }

    if (user.role != Role.ADMIN) {
      filters.OR = [
        { assignedToId: user.id },
        { project: { members: { some: { userId: user.id } } } }
      ];
    }

    return repo.findAll(filters);
  }

  async getTaskById(id: string, user: UserSlice) {
    const task = await repo.findById(id);
    if (!task) {
      throw new AppError("Task not found.", 404, "NOT_FOUND");
    }

    if (user.role != Role.ADMIN) {
      const isAllowed =
        task.assignedToId === user.id ||
        task.project.createdById === user.id ||
        task.project.members.some(m => m.userId === user.id);

      if (!isAllowed) {
        throw new AppError("Forbidden", 403, "NOT_ENOUGH_ACCESS");
      }
    }

    return task;
  }

  async updateTask(id: string, data: UpdateTaskInput, user: UserSlice) {

    const task = await repo.findById(id);

    if (!task) {
      throw new AppError("Task not found", 404, "NOT_FOUND");
    }

    const isAllowed =
      user.role === "ADMIN" ||
      task.project.createdById === user.id ||
      task.assignedToId === user.id;

    if (!isAllowed) {
      throw new AppError("Forbidden", 403, "NOT_ENOUGH_ACCESS");
    }

    const updated = await repo.update(id, data);

    await activityService.log({
      action: "TASK_UPDATED",
      entity: "Task",
      entityId: id,
      userId: user.id,
      meta: data
    });

    return updated;
  }

  async deleteTask(id: string, user: UserSlice) {

    const task = await repo.findById(id);

    if (!task) {
      throw new AppError("Task not found", 404, "NOT_FOUND");
    }

    if (
      user.role !== "ADMIN" &&
      task.project.createdById !== user.id
    ) {
      throw new AppError("Forbidden", 403, "NOT_ENOUGH_ACCESS");
    }

    await repo.delete(id);

    await activityService.log({
      action: "TASK_DELETED",
      entity: "Task",
      entityId: id,
      userId: user.id
    });
  }
}