import { prisma } from "../../config/database.ts";
import type { ActivityDTO } from "./activity.types.ts";

export class ActivityRepository {

  create(data: ActivityDTO) {
    return prisma.activityLog.create({
      data
    });
  }

  findByEntity(entity: string, entityId: string) {
    return prisma.activityLog.findMany({
      where: { entity, entityId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true,
            updatedAt: true
          }
        }
      },
      orderBy: { createdAt: "desc" }
    });
  }
}