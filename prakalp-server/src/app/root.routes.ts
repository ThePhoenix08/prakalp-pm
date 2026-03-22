import type { Request, Response } from "express";
import { prisma } from "../config/database.ts";
import { CONSTANTS } from "../config/constants.ts";
import pkg from "../../package.json" with { type: 'json' };

export const rootController = (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "API is running",
    routes: {
      health: "/health",
      docs: "/api-docs"
    },
    meta: {
      service: pkg.name,
      version: pkg.version || "1.0.0",
      timestamp: new Date().toISOString()
    }
  });
};

export const healthController = async (_req: Request, res: Response) => {
  const start = Date.now();

  let dbStatus: "up" | "down" = "up";
  let dbError: string | null = null;

  try {
    await prisma.$queryRawUnsafe("SELECT 1");
  } catch (err: any) {
    dbStatus = "down";
    dbError = err?.message || "Unknown DB error";
  }

  const responseTime = Date.now() - start;

  const isHealthy = dbStatus === "up";

  const statusCode = isHealthy ? 200 : 503;

  res.status(statusCode).json({
    success: isHealthy,
    message: isHealthy ? "Service is healthy" : "Service is unhealthy",

    checks: {
      database: {
        status: dbStatus,
        ...(dbError && { error: dbError })
      }
    },

    meta: {
      uptime: process.uptime(),
      responseTime: `${responseTime}ms`,
      timestamp: new Date().toISOString(),
      environment: CONSTANTS.NODE_ENV
    }
  });
};