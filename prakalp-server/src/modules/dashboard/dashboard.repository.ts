import { prisma } from "../../config/database.ts";
import type { UserSlice } from "../project/project.types.ts";

export class DashboardRepository {

  async getProjectStats(projectId: string, userId: string) {

    const [
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks,
      overdueTasks,
      lowPriority,
      mediumPriority,
      highPriority,
      myTasks
    ] = await Promise.all([

      prisma.task.count({ where: { projectId } }),

      prisma.task.count({
        where: { projectId, status: "COMPLETED" }
      }),

      prisma.task.count({
        where: { projectId, status: "PENDING" }
      }),

      prisma.task.count({
        where: { projectId, status: "IN_PROGRESS" }
      }),

      prisma.task.count({
        where: {
          projectId,
          dueDate: { lt: new Date() },
          status: { not: "COMPLETED" }
        }
      }),

      prisma.task.count({
        where: { projectId, priority: "LOW" }
      }),

      prisma.task.count({
        where: { projectId, priority: "MEDIUM" }
      }),

      prisma.task.count({
        where: { projectId, priority: "HIGH" }
      }),

      prisma.task.count({
        where: { projectId, assignedToId: userId }
      })
    ]);

    return {
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks,
      overdueTasks,
      tasksByPriority: {
        LOW: lowPriority,
        MEDIUM: mediumPriority,
        HIGH: highPriority
      },
      myTasks
    };
  }

  async getUserStats(user: UserSlice) {
    const [totalTasks, completedTasks, pendingTasks] = await Promise.all([
      prisma.task.count({ where: { assignedToId: user.id } }),
      prisma.task.count({
        where: {
          assignedToId: user.id,
          status: "COMPLETED"
        }
      }),
      prisma.task.count({
        where: {
          assignedToId: user.id,
          status: { not: "COMPLETED" }
        }
      })
    ]);

    return {
      totalTasks,
      completedTasks,
      pendingTasks
    };
  }

  async calculateTeamPerformance(projectId: string) {
    const [grouped, completedGrouped] = await Promise.all([
      prisma.task.groupBy({
        by: ["assignedToId"],
        where: { projectId },
        _count: true
      }),
      prisma.task.groupBy({
        by: ["assignedToId"],
        where: { projectId, status: "COMPLETED" },
        _count: true
      })
    ]);

    const completedMap = new Map(
      completedGrouped.map(g => [g.assignedToId, g._count])
    );

    const result = grouped.map(g => ({
      userId: g.assignedToId,
      totalTasks: g._count,
      completedTasks: completedMap.get(g.assignedToId) || 0
    }));

    return result;
  }

  async getAdminStats() {
    const [
      totalUsers,
      totalProjects,
      totalTasks,
      completedTasks
    ] = await Promise.all([
      prisma.user.count(),
      prisma.project.count(),
      prisma.task.count(),
      prisma.task.count({ where: { status: "COMPLETED" } })
    ]);

    return {
      totalUsers,
      totalProjects,
      totalTasks,
      completedTasks
    };
  }
}