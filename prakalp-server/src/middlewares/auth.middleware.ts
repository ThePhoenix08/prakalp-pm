import type { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/errors/AppError.ts";
import { CONSTANTS } from "../config/constants.ts";
import jwt from "jsonwebtoken";

export function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;
  if(!authHeader) return next(new AppError("Token missing.", 401, "TOKEN_MISSING"));

  const token = authHeader.split(" ")[1];
  if(!token) return next(new AppError("Token missing.", 401, "TOKEN_MISSING"));

  try {
    const decoded = jwt.verify(
      token,
      CONSTANTS.JWT_SECRET as string
    ) as any;

    req.user = {
      id: decoded.id,
      role: decoded.role
    };

    next();
  } catch {
    next(new AppError("Invalid token", 401, "INVALID_TOKEN"));
  }
}