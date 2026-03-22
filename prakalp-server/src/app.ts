import express from "express";
import type { NextFunction } from "express";
import swaggerUi from "swagger-ui-express";
import helmet from "helmet";
import cors from "cors";

import { errorHandler } from "./middlewares/error.middleware.ts";
import { rateLimiter } from "./config/rateLimit.ts";

import authRoutes from "./modules/auth/auth.routes.ts";
import projectRoutes from "./modules/project/project.routes.ts";
import taskRoutes from "./modules/tasks/task.routes.ts";
import commentRoutes from "./modules/comment/comment.routes.ts";
import dashboardRoutes from "./modules/dashboard/dashboard.routes.ts";
import activityRoutes from "./modules/activity/activity.routes.ts";
import { AppError } from "./utils/errors/AppError.ts";
import { healthController, rootController } from "./app/root.routes.ts";
import { swaggerSpec } from "./config/swagger.ts";
import { corsPolicy } from "./config/cors.ts";

const app = express();

app.use(helmet());
app.use(cors(corsPolicy))
app.use(rateLimiter);
app.use(express.urlencoded({ extended: true }))
app.use(express.json())

app.get("/", rootController);
app.get("/health", healthController);

app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    swaggerOptions: {
      persistAuthorization: true
    }
  })
);

app.use("/api/auth", authRoutes);
app.use("/api/project", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/activity", activityRoutes);

app.use((_req, _res, next: NextFunction) => next(new AppError("Route not found", 404, "NOT_FOUND")));
app.use(errorHandler);

export default app;