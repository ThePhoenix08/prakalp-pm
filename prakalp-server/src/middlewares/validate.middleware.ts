import type { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/errors/AppError.ts";
import { z, type ZodType } from "zod";
import { logger } from "../config/logger.ts";

export const validate = (schema: ZodType) => (req: Request, _res: Response, next: NextFunction) => {
  logger.info(req.body);

  const result = schema.safeParse(req.body);

  if (!result.success) {
    throw new AppError(
      "Validation failed",
      400,
      "VALIDATION_ERROR",
      z.treeifyError(result.error)
    );
  }

  req.body = result.data;
  next();
};