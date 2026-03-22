import { assertParam, assertUser } from "../../utils/assert.ts";
import type { ApiResponse } from "../../utils/interfaces/api.ts";
import { DashboardService } from "./dashboard.service.ts";
import type { Request, Response } from "express";

const service = new DashboardService();

export class DashboardController {

  async getProjectDashboard(
    req: Request,
    res: Response
  ) {
    assertParam(req.params["projectId"], "projectId");
    assertUser(req.user);
    const data = await service.getProjectDashboard(
      req.params["projectId"] as string,
      req.user
    );

    const response: ApiResponse = {
      success: true,
      message: "Dashboard data fetched",
      data
    }

    res.status(200).json(response);
  }

  async getUserDashboard(
    req: Request,
    res: Response
  ) {
    assertUser(req.user);
    const data = await service.getUserDashboard(req.user);

    const response: ApiResponse = {
      success: true,
      message: "User dashbaord fetched successfully.",
      data
    }

    res.status(200).json(response);
  }

  async getTeamPerformance(
    req: Request,
    res: Response
  ) {
    assertUser(req.user);
    assertParam(req.params["projectId"], "projectId");
    const data = await service.getTeamPerformance(req.params["projectId"] as string, req.user);

    const response: ApiResponse = {
      success: true,
      message: "Team Performance fetched successfully.",
      data
    }

    res.status(200).json(response);
  }

  async getAdminDashboard(
    req: Request,
    res: Response
  ) {
    assertUser(req.user);
    const data = await service.getAdminDashboard(req.user);

    const response: ApiResponse = {
      success: true,
      message: "Admin dashboard fetched successfully.",
      data
    }

    res.status(200).json(response);
  }
}