import { assertFound } from "../../utils/assert.ts";
import { errors } from "../../utils/errors/errors.ts";
import { ActivityService } from "../activity/activity.service.ts";
import type { UserSlice } from "../project/project.types.ts";
import { TasksRepository } from "../tasks/task.repository.ts";
import { CommentsRepository } from "./comment.repository.ts";
import type { CreateCommentInput, UpdateCommentInput } from "./comment.schema.ts";

const repo = new CommentsRepository();
const taskRepo = new TasksRepository();
const activityService = new ActivityService();

export class CommentsService {

  async createComment(data: CreateCommentInput, user: UserSlice) {

    let task = await taskRepo.findById(data.taskId);
    task = assertFound(task, "task");

    const isAllowed =
      user.role === "ADMIN" ||
      task.assignedToId === user.id ||
      task.project.createdById === user.id ||
      task.project.members.some(m => m.id === user.id);

    if (!isAllowed) throw errors.forbidden();

    const comment = repo.create({
      text: data.text,
      taskId: data.taskId,
      userId: user.id
    });

    await activityService.log({
      action: "COMMENT_ADDED",
      entity: "Task",
      entityId: data.taskId,
      userId: user.id,
      meta: {
        text: data.text
      }
    });

    return comment;
  }

  async getComments(taskId: string, user: UserSlice) {

    let task = await taskRepo.findById(taskId);
    task = assertFound(task, "task");

    const isAllowed =
      user.role === "ADMIN" ||
      task.assignedToId === user.id ||
      task.project.createdById === user.id ||
      task.project.members.some(m => m.id === user.id);

    if (!isAllowed) {
      throw errors.forbidden();
    }

    return repo.findByTaskId(taskId);
  }

  async updateComment(id: string, data: UpdateCommentInput, user: UserSlice) {

    let comment = await repo.findById(id);
    comment = assertFound(comment, "comment");

    // Only owner or admin
    if (user.role !== "ADMIN" && comment.userId !== user.id) {
      throw errors.forbidden();
    }

    return repo.update(id, {
      text: data.text,
    });
  }

  async deleteComment(id: string, user: UserSlice) {

    let comment = await repo.findById(id);
    comment = assertFound(comment, "comment");

    if (user.role !== "ADMIN" && comment.userId !== user.id) {
      throw errors.forbidden();
    }

    return repo.delete(id);
  }
}