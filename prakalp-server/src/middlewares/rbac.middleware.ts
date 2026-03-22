import { Role } from "@prisma/client";
import { AppError } from "../utils/errors/AppError.ts";
import type { NextFunction, Request, Response } from "express";

export function authorize(...roles: Role[]) {
  return (
    req: Request,
    _res: Response,
    next: NextFunction
  ) => {
    if (!req.user) {
      return next(new AppError("Unauthorized", 401, "UNAUTHORISED"));
    }

    if(req.user.role != Role.ADMIN && !roles.includes(req.user.role as Role)) {
      return next(new AppError("Forbidden", 403, "INSUFFICIENT_ROLE"));
    }

    next();
  }
}