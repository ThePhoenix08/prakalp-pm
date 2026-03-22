import z from "zod";
import { logger } from "../../config/logger.ts";
import { assertParam, assertUser } from "../../utils/assert.ts";
import { AppError } from "../../utils/errors/AppError.ts";
import type { ApiResponse } from "../../utils/interfaces/api.ts";
import { taskQuerySchema } from "./task.schema.ts";
import { TaskService } from "./task.service.ts";
import type { Request, Response } from "express";

const service = new TaskService();

export class TasksController {

  async create(req: Request, res: Response) {
    assertUser(req.user);
    const task = await service.createTask(req.body, req.user);

    res.status(201).json({
      success: true,
      message: "Task created",
      data: task
    });
  }

  async getAll(req: Request, res: Response) {
    assertUser(req.user);

    console.debug(req.query);
    const result = taskQuerySchema.safeParse(req.query);
    if (!result.success) {
      logger.error("Query params error: ", JSON.stringify(z.treeifyError(result.error)))
      throw new AppError("Invalid query params", 400, "INVALID_QUERY");
    }

    const tasks = await service.getTasks(req.query, req.user);

    const foundAtleastOneTask = tasks.length > 0;
    const response: ApiResponse = {
      success: true,
      data: foundAtleastOneTask ? tasks : [],
      message: foundAtleastOneTask ? "Tasks fetched successfully." : "No tasks found"
    }

    res.status(200).json(response);
  }

  async getById(req: Request, res: Response) {
    assertParam(req.params["id"], "id");
    assertUser(req.user);
    const task = await service.getTaskById(req.params["id"] as string, req.user);

    res.json({
      success: true,
      message: "Task fetched",
      data: task
    });
  }

  async update(req: Request, res: Response) {
    assertParam(req.params["id"], "id");
    assertUser(req.user);
    const task = await service.updateTask(
      req.params["id"] as string,
      req.body,
      req.user
    );

    res.json({
      success: true,
      message: "Task updated",
      data: task
    });
  }

  async delete(req: Request, res: Response) {
    assertParam(req.params["id"], "id");
    assertUser(req.user);
    await service.deleteTask(req.params["id"] as string, req.user);

    res.json({
      success: true,
      message: "Task deleted"
    });
  }
}