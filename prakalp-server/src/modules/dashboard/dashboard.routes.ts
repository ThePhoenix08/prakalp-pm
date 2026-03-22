import { Router } from "express";
import { DashboardController } from "./dashboard.controller.ts";
import { authenticate } from "../../middlewares/auth.middleware.ts";
import { authorize } from "../../middlewares/rbac.middleware.ts";
import { Role } from "@prisma/client";

const router = Router();
const controller = new DashboardController();

router.use(authenticate);

/**
 * @swagger
 * /dashboard/me:
 *   get:
 *     summary: Get user dashboard
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 */
router.get("/me", controller.getUserDashboard);

/**
 * @swagger
 * /dashboard/admin:
 *   get:
 *     summary: Get admin system stats
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 */
router.get("/admin", authorize(Role.ADMIN), controller.getAdminDashboard);

router.get("/project/:projectId", controller.getProjectDashboard);

/**
 * @swagger
 * /dashboard/project/{projectId}/team:
 *   get:
 *     summary: Get team performance
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 */
router.get("/project/:projectId/team", authorize(Role.PROJECT_MANAGER), controller.getTeamPerformance);

export default router;