import { Router } from "express";
import { ProjectsController } from "./project.controller.ts";
import { authenticate } from "../../middlewares/auth.middleware.ts";
import { authorize } from "../../middlewares/rbac.middleware.ts";
import { Role } from "@prisma/client";
import { validate } from "../../middlewares/validate.middleware.ts";
import { addMemberSchema, bulkAddMembersSchema, createProjectSchema, updateProjectSchema } from "./project.schema.ts";


const router = Router();
const controller = new ProjectsController();

router.use(authenticate);

/**
 * @openapi
 * /projects:
 *   post:
 *     tags:
 *       - Project
 *     summary:
 *       Create a new project
 *     description:
 *       Allows a PROJECT_MANAGER to create a new project.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/x-www-form-urlencoded:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - startDate
 *               - endDate
 *             properties:
 *               name:
 *                 type: string
 *                 example: Task Management System
 *               description:
 *                 type: string
 *                 nullable: true
 *                 example: Project to manage tasks and teams
 *               startDate:
 *                 type: string
 *                 format: date-time
 *                 example: 2026-03-21T10:00:00.000Z
 *               endDate:
 *                 type: string
 *                 format: date-time
 *                 example: 2026-04-21T10:00:00.000Z
 *     responses:
 *       201:
 *         description: Project created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Project created successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: proj123
 *                     name:
 *                       type: string
 *                       example: Task Management System
 *                     description:
 *                       type: string
 *                       nullable: true
 *                       example: Project to manage tasks and teams
 *                     status:
 *                       type: string
 *                       enum: [PLANNED, ACTIVE, COMPLETED]
 *                       example: PLANNED
 *                     startDate:
 *                       type: string
 *                       format: date-time
 *                       example: 2026-03-21T10:00:00.000Z
 *                     endDate:
 *                       type: string
 *                       format: date-time
 *                       example: 2026-04-21T10:00:00.000Z
 *                     createdById:
 *                       type: string
 *                       example: user123
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                       example: 2026-03-21T10:00:00.000Z
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *                       example: 2026-03-21T10:00:00.000Z
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized (missing/invalid token)
 *       403:
 *         description: Forbidden (PROJECT_MANAGER role required)
 *       500:
 *         description: Internal server error
 */
router.post("/", authorize(Role.PROJECT_MANAGER), validate(createProjectSchema), controller.create);

/**
 * @openapi
 * /projects:
 *   get:
 *     tags:
 *       - Project
 *     summary:
 *       Get all projects
 *     description:
 *       Fetch all projects accessible to the authenticated user.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Projects fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Projects fetched
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         example: proj123
 *                       name:
 *                         type: string
 *                         example: Task Management System
 *                       description:
 *                         type: string
 *                         nullable: true
 *                         example: Project to manage tasks and teams
 *                       status:
 *                         type: string
 *                         enum: [PLANNED, ACTIVE, COMPLETED]
 *                         example: ACTIVE
 *                       startDate:
 *                         type: string
 *                         format: date-time
 *                         example: 2026-03-21T10:00:00.000Z
 *                       endDate:
 *                         type: string
 *                         format: date-time
 *                         example: 2026-04-21T10:00:00.000Z
 *                       createdById:
 *                         type: string
 *                         example: user123
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                         example: 2026-03-21T10:00:00.000Z
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *                         example: 2026-03-21T10:00:00.000Z
 *       401:
 *         description: Unauthorized (user not authenticated)
 *       500:
 *         description: Internal server error
 */
router.get("/", controller.getAll);


router.get("/:id", controller.getById);


router.get("/:id/members", authorize(Role.PROJECT_MANAGER), controller.getProjectMembers);


router.post("/:id/members", authorize(Role.PROJECT_MANAGER), validate(addMemberSchema), controller.addMember);


router.patch("/:id", authorize(Role.PROJECT_MANAGER), validate(updateProjectSchema), controller.update);


router.delete("/:id", authorize(Role.ADMIN), controller.delete);

/**
 * @swagger
 * /project/{id}/members/bulk:
 *   post:
 *     summary: Bulk add users to project
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Members added
 */
router.post("/:id/members/bulk", authorize(Role.PROJECT_MANAGER), validate(bulkAddMembersSchema), controller.bulkAddMembers);
router.delete("/:id/members/bulk", authorize(Role.PROJECT_MANAGER), validate(bulkAddMembersSchema), controller.bulkRemoveMembers);

export default router;