import { Role } from "@prisma/client";
import { prisma } from "../../config/database.ts";
import type { CreateProjectInput, UpdateProjectInput } from "./project.schema.ts";
import { mapUpdateProjectInput } from "./project.mapper.ts";

export class ProjectsRepository {

  create(data: CreateProjectInput & { createdById: string; }) {
    return prisma.project.create({ data });
  }

  findById(id: string) {
    return prisma.project.findUnique({
      where: { id },
      include: {
        members: {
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
        }
      }
    });
  }

  findAllForUser(userId: string, role: Role) {

    if (role === Role.ADMIN) {
      return prisma.project.findMany();
    }

    return prisma.project.findMany({
      where: {
        OR: [
          { createdById: userId },
          {
            members: {
              some: { userId }
            }
          }
        ]
      }
    });
  }

  addMember(projectId: string, userId: string) {
    return prisma.projectMember.create({
      data: {
        projectId,
        userId
      }
    });
  }

  update(id: string, input: UpdateProjectInput) {
    return prisma.project.update({
      where: { id },
      data: mapUpdateProjectInput(input)
    });
  }

  delete(id: string) {
    return prisma.project.delete({
      where: { id }
    });
  }

  async bulkAddMembers(data: { projectId: string, userId: string }[]) {
    return prisma.projectMember.createMany({
      data,
      skipDuplicates: true
    })
  }

  async bulkRemoveMembers(projectId: string, data: { userIds: string[] }) {
    return prisma.projectMember.deleteMany({
      where: {
        projectId,
        userId: { in: data.userIds }
      }
    })
  }

  async getProjectMembers(projectId: string) {
    return prisma.projectMember.findMany({
      where: { projectId },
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
    })
  }
}