import type { Prisma, User } from "@prisma/client";
import { prisma } from "../../config/database.ts";
import type { CreateUserDTO } from "./auth.types.ts";
import type { BulkRoleUpdateInput, BulkUserDeleteInput, ChangeRoleInput } from "./auth.schema.ts";

export class AuthRespository {
  async findUserByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { email },
    })
  };

  async findUserById(userId: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { id: userId },
    })
  };

  async findMany(filters: Prisma.UserWhereInput) {
    const safeUserSelect = {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      updatedAt: true
    } satisfies Prisma.UserSelect;

    return prisma.user.findMany({
      where: filters,
      select: safeUserSelect
    });
  }

  async createUser(data: CreateUserDTO): Promise<User | null> {
    return prisma.user.create({ data })
  };

  async updateUserRole(userId: string, input: ChangeRoleInput) {
    return prisma.user.update({
      where: { id: userId },
      data: input
    })
  }

  async deleteUser(userId: string) {
    return prisma.user.delete({ where: { id: userId } });
  }

  async updateRoleBulk(input: BulkRoleUpdateInput) {
    return prisma.user.updateMany({
      where: {
        id: { in: input.userIds }
      },
      data: {
        role: input.role
      }
    });
  }

  async bulkUserDelete(input: BulkUserDeleteInput) {
    return prisma.user.deleteMany({
      where: {
        id: { in: input.userIds }
      }
    });
  }
}