import type { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/errors/AppError.ts";
import type { ApiErrorResponse } from "../utils/interfaces/api.ts";
import { logger } from "../config/logger.ts";

function cleanStack (stack?: string) {
  if (!stack) return undefined;
  const root = process.cwd();
  
  return stack
    .split("\n")
    .map(line => line.replace(root, "."))
    .join("\n");
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  let statusCode = 500;
  let message = "Internal Server Error";
  let errorCode = "INTERNAL_ERROR";
  let details: any = null;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    errorCode = err.errorCode;
    details = err.details;
  }

  const stack = cleanStack(err.stack);
  logger.error(message, stack);

  const response: ApiErrorResponse = {
    success: false,
    message,
    errorCode,
    details,
  }

  res.status(statusCode).json(response);
}