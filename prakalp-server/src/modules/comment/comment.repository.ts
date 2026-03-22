import { prisma } from "../../config/database.ts";
import type { CreateCommentInput, UpdateCommentInput } from "./comment.schema.ts";

export class CommentsRepository {

  create(data: CreateCommentInput & { userId: string }) {
    return prisma.comment.create({
      data,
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
      }
    });
  }

  findByTaskId(taskId: string) {
    return prisma.comment.findMany({
      where: { taskId },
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
      orderBy: {
        createdAt: "asc"
      }
    });
  }

  findById(id: string) {
    return prisma.comment.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true,
            updatedAt: true
          },
        },
        task: {
          include: {
            project: true
          }
        }
      }
    });
  }

  update(id: string, data: UpdateCommentInput) {
    return prisma.comment.update({
      where: { id },
      data
    });
  }

  delete(id: string) {
    return prisma.comment.delete({
      where: { id }
    });
  }
}