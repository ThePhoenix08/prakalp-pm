import type { Request, Response } from "express";
import { ProjectsService } from "./project.service.ts";
import { AppError } from "../../utils/errors/AppError.ts";
import { assertParam, assertUser } from "../../utils/assert.ts";
import type { ApiResponse } from "../../utils/interfaces/api.ts";

const service = new ProjectsService();

export class ProjectsController {
  async create(req: Request, res: Response) {
    if (!req.user) throw new AppError("User not authenticated.", 401, "NOT_AUTHENTICATED");
    const project = await service.createProject(req.body, req.user);

    res.status(201).json({
      success: true,
      message: "Project created",
      data: project
    });

  }

  async getAll(req: Request, res: Response) {
    if (!req.user) throw new AppError("User not authenticated.", 401, "NOT_AUTHENTICATED");
    const projects = await service.getProjects(req.user);

    res.json({
      success: true,
      message: "Projects fetched",
      data: projects ?? []
    });

  }

  async getById(req: Request, res: Response) {
    assertParam(req.params['id'], "id");

    const project = await service.getProjectById(
      req.params['id'] as string,
      req.user
    );

    res.json({
      success: true,
      message: "Project fetched",
      data: project
    });
  }

  async addMember(req: Request, res: Response) {
    assertParam(req.params['id'], "id");
    if (!req.user) throw new AppError("User not authenticated.", 401, "NOT_AUTHENTICATED");

    const result = await service.addMember(
      req.params['id'] as string,
      req.body.userId,
      req.user
    );

    res.json({
      success: true,
      message: "Member added",
      data: result
    });

  }

  async update(req: Request, res: Response) {
    assertParam(req.params['id'], "id");
    if (!req.user) throw new AppError("User not authenticated.", 401, "NOT_AUTHENTICATED");

    const project = await service.updateProject(
      req.params['id'] as string,
      req.body,
      req.user
    );

    res.json({
      success: true,
      message: "Project updated",
      data: project
    });

  }

  async delete(req: Request, res: Response) {
    assertParam(req.params['id'], "id");
    assertUser(req.user);

    await service.deleteProject(req.params['id'] as string, req.user);

    res.json({
      success: true,
      message: "Project deleted"
    });
  }

  async bulkAddMembers(req: Request, res: Response) {
    assertParam(req.params['id'], "id");
    assertUser(req.user);

    const { count } = await service.bulkAddMembers(req.params["id"] as string, req.body, req.user);

    const response: ApiResponse = {
      success: true,
      data: { count },
      message: `Added ${count} members to the project`
    }

    res.status(200).json(response);
  }

  async bulkRemoveMembers(req: Request, res: Response) {
    assertParam(req.params['id'], "id");
    assertUser(req.user);

    const { count } = await service.bulkRemoveMembers(req.params["id"] as string, req.body, req.user);

    const response: ApiResponse = {
      success: true,
      data: { count },
      message: `Removed ${count} members of the project`
    }

    res.status(200).json(response);
  }

  async getProjectMembers(req: Request, res: Response) {
    assertParam(req.params['id'], "id");
    assertUser(req.user);

    const members = await service.getProjectMembers(req.params["id"] as string, req.user);

    const response: ApiResponse = {
      success: true,
      data: members,
      message: `Fetched ${members.length} members of the project`
    }

    res.status(200).json(response);
  }
}