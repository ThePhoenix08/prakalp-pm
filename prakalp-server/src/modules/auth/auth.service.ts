import { CONSTANTS } from "../../config/constants.ts";
import { AppError } from "../../utils/errors/AppError.ts";
import { AuthRespository } from "./auth.repository.ts";
import type { AuthPayload } from "./auth.types.ts";
import * as argon2 from "argon2";
import jwt from "jsonwebtoken";
import type { BulkRoleUpdateInput, BulkUserDeleteInput, ChangeRoleInput, LoginInput, RegisterInput, UserQuery } from "./auth.schema.ts";
import { Role, type User } from "@prisma/client";
import type { UserSlice } from "../project/project.types.ts";
import { errors } from "../../utils/errors/errors.ts";
import { assertFound } from "../../utils/assert.ts";

const repo = new AuthRespository();

export class AuthService {
  async findUserIfExists(
    prop: "email" | "id",
    value: string
  ): Promise<User | null> {
    switch (prop) {
      case "email":
        return repo.findUserByEmail(value);
      case "id":
        return repo.findUserById(value);
      default:
        throw new Error("Invalid prop");
    }
  }

  async hashPassword(password: string) {
    return await argon2.hash(password);
  }

  async verifyPassword(hash: string, password: string) {
    try {
      return (await argon2.verify(hash, password))
    } catch (err) {
      throw new AppError("Error verifying password.", 500, "INTERNAL_ERROR");
    }
  }

  generateToken(user: User) {
    const payload: AuthPayload = {
      id: user.id,
      role: user.role
    }
    return jwt.sign(payload, CONSTANTS.JWT_SECRET, { expiresIn: CONSTANTS.TOKEN_EXPIRY });
  }

  sanitizeUser(user: User) {
    const { passwordHash, ...safeUser } = user;
    return safeUser;
  }

  async register(input: RegisterInput) {
    const existingUser = await this.findUserIfExists("email", input.email);
    if (existingUser) {
      throw new AppError("User already exists.", 409, "USER_ALREADY_EXISTS");
    }

    const passwordHash = await this.hashPassword(input.password);

    const user = await repo.createUser({
      name: input.name,
      email: input.email,
      passwordHash,
      role: input.role as Role
    })
    if (!user) {
      throw new AppError("User creation error.", 500, "USER_CREATE_ERROR");
    }

    const token = this.generateToken(user);
    if (!token) {
      throw new AppError("Token generation error.", 500, "CREATE_TOKEN_ERROR");
    }

    return {
      user: this.sanitizeUser(user),
      token
    }
  }

  async login(input: LoginInput) {
    const user = await this.findUserIfExists("email", input.email);
    if (!user) throw new AppError("Invalid Credentials.", 401, "INVALID_CREDENTIALS");

    const isValid = await this.verifyPassword(user.passwordHash, input.password);
    if (!isValid) {
      throw new AppError("Invalid Credentials", 401, "INVALID_CREDENTIALS");
    }

    const token = this.generateToken(user);
    if (!token) throw new AppError("Token generation error.", 500, "CREATE_TOKEN_ERROR");

    return {
      user: this.sanitizeUser(user),
      token
    }
  }

  async changeUserRole(id: string, input: ChangeRoleInput, user: UserSlice) {
    if (user.role != Role.ADMIN) {
      throw errors.forbidden("Only admin can change roles.");
    }

    let targetUser = await this.findUserIfExists("id", id);
    targetUser = assertFound(targetUser, "target-user");

    const newUser = await repo.updateUserRole(targetUser.id, input);

    return this.sanitizeUser(newUser);
  }

  async deleteUserAccount(targetUserId: string, user: UserSlice) {
    if (user.role != Role.ADMIN) {
      throw errors.forbidden("Only admin can change roles.");
    }

    let targetUser = await this.findUserIfExists("id", targetUserId);
    targetUser = assertFound(targetUser, "target-user");

    const deleted = await repo.deleteUser(targetUser.id);

    return this.sanitizeUser(deleted);
  }

  async getUserById(targetUserId: string, user: UserSlice) {
    if (user.role !== "ADMIN" && user.id !== targetUserId) {
      throw errors.forbidden();
    }

    let targetUser = await repo.findUserById(targetUserId);
    targetUser = assertFound(targetUser, "target-user");

    return this.sanitizeUser(targetUser);
  }

  async getUsers(query: UserQuery, user: UserSlice) {
    if (user.role !== "ADMIN") {
      throw errors.forbidden();
    }

    const filters: any = {};

    if (query.role) filters.role = query.role;
    if (query.email) filters.email = { contains: query.email };
    if (query.name) filters.name = { contains: query.name };

    return await repo.findMany(filters);
  }

  async bulkRoleChange(input: BulkRoleUpdateInput, user: UserSlice) {
    if (user.role !== "ADMIN") {
      throw errors.forbidden();
    }

    return await repo.updateRoleBulk(input);
  }

  async bulkDeleteUser(input: BulkUserDeleteInput, user: UserSlice) {
    if (user.role !== "ADMIN") {
      throw errors.forbidden();
    }

    return await repo.bulkUserDelete(input);
  }
}