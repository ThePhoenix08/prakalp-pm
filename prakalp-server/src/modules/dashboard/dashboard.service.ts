import { Role } from "@prisma/client";
import { assertFound } from "../../utils/assert.ts";
import { errors } from "../../utils/errors/errors.ts";
import { ProjectsRepository } from "../project/project.repository.ts";
import type { UserSlice } from "../project/project.types.ts";
import { DashboardRepository } from "./dashboard.repository.ts";

const repo = new DashboardRepository();
const projectRepo = new ProjectsRepository();

export class DashboardService {

  async getProjectDashboard(projectId: string, user: UserSlice) {

    let project = await projectRepo.findById(projectId);
    project = assertFound(project, "project");

    // RBAC check
    const isAllowed =
      user.role === "ADMIN" ||
      project.createdById === user.id ||
      project.members.some(m => m.id === user.id);

    if (!isAllowed) {
      throw errors.forbidden();
    }

    const stats = await repo.getProjectStats(projectId, user.id);

    const completionRate =
      stats.totalTasks === 0
        ? 0
        : Math.round((stats.completedTasks / stats.totalTasks) * 100);

    return {
      ...stats,
      completionRate
    };
  }

  async getUserDashboard(user: UserSlice) {
    return repo.getUserStats(user);
  }

  async getTeamPerformance(projectId: string, user: UserSlice) {
    assertFound(await projectRepo.findById(projectId), "project");

    if (!["ADMIN", "PROJECT_MANAGER"].includes(user.role)) {
      throw errors.forbidden();
    }

    return await repo.calculateTeamPerformance(projectId);
  }

  async getAdminDashboard(user: UserSlice) {
    if(user.role != Role.ADMIN) {
      throw errors.forbidden();
    }

    return await repo.getAdminStats();
  }
}