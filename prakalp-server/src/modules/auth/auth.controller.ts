import { assertFound, assertParam, assertUser } from "../../utils/assert.ts";
import { AppError } from "../../utils/errors/AppError.ts";
import type { ApiResponse } from "../../utils/interfaces/api.ts";
import { userQuerySchema } from "./auth.schema.ts";
import { AuthService } from "./auth.service.ts";
import type { Request, Response } from "express";

const service = new AuthService();

export class AuthController {
  async register(req: Request, res: Response) {
    const { user, token } = await service.register(req.body);

    const response: ApiResponse = {
      success: true,
      message: "User registered successfully",
      data: user
    }

    res.set('Authorization', `Bearer ${token}`)
    res.status(201).json(response);
  }

  async login(req: Request, res: Response) {
    const { user, token } = await service.login(req.body);

    const response: ApiResponse = {
      success: true,
      message: "User logged in successfully.",
      data: user
    }

    res.set('Authorization', `Bearer ${token}`)
    res.status(200).json(response);
  }

  async getProfile(
    req: Request,
    res: Response
  ) {
    const response: ApiResponse = {
      success: true,
      message: "User profile fetched successfully.",
      data: req.user
    };

    res.status(200).json(response);
  }

  async updateUserRole(
    req: Request,
    res: Response
  ) {
    assertUser(req.user);
    assertParam(req.params["id"], "id");

    const user = await service.changeUserRole(
      req.params["id"] as string,
      req.body,
      req.user
    )

    const response: ApiResponse = {
      success: true,
      message: `User role updated to ${user.role}`,
      data: user
    }

    return res.status(200).json(response)
  }

  async deleteUser(
    req: Request,
    res: Response
  ) {
    assertUser(req.user);
    assertParam(req.params["id"], "id");

    const user = await service.deleteUserAccount(
      req.params["id"] as string,
      req.user
    )

    const response: ApiResponse = {
      success: true,
      message: "User deleted successfully",
      data: { id: user.id }
    }

    return res.status(200).json(response)
  }

  async getUser(req: Request, res: Response) {
    assertUser(req.user);
    assertParam(req.params["id"], "id");

    let user = await service.getUserById(req.params["id"] as string, req.user);
    user = assertFound(user, "user");

    const response: ApiResponse = {
      success: true,
      data: user,
      message: "User fetched successfully."
    }

    res.status(200).json(response);
  }

  async getManyUsers(req: Request, res: Response) {
    assertUser(req.user);

    const result = userQuerySchema.safeParse(req.query);
    if (!result.success) {
      throw new AppError("Invalid query params", 400, "INVALID_QUERY");
    }

    const users = await service.getUsers(req.params, req.user);
    const foundAtleastOneUser = users.length > 0;
    const response: ApiResponse = {
      success: true,
      data: foundAtleastOneUser ? users : [],
      message: foundAtleastOneUser ? "User fetched successfully." : "No users found"
    }

    res.status(200).json(response);
  }

  async updateBulkRoles(req: Request, res: Response) {
    assertUser(req.user);
    const { count } = await service.bulkRoleChange(req.body, req.user);

    const response: ApiResponse = {
      success: true,
      data: { count },
      message: `Updated ${count} users' role`
    }

    res.status(200).json(response);
  }

  async deleteBulkUsers(req: Request, res: Response) {
    assertUser(req.user);
    const { count } = await service.bulkDeleteUser(req.body, req.user);

    const response: ApiResponse = {
      success: true,
      data: { count },
      message: `Permanently deleted ${count} users`
    }

    res.status(200).json(response);
  }
}