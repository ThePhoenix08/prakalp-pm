import { Router } from "express";
import { TasksController } from "./task.controller.ts";
import { authenticate } from "../../middlewares/auth.middleware.ts";
import { authorize } from "../../middlewares/rbac.middleware.ts";
import { Role } from "@prisma/client";
import { validate } from "../../middlewares/validate.middleware.ts";
import { createTaskSchema, updateTaskSchema } from "./task.schema.ts";

const router = Router();
const controller = new TasksController();

router.use(authenticate);

/**
 * @swagger
 * /tasks:
 *   post:
 *     summary: Create task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 */
router.post("/", authorize(Role.PROJECT_MANAGER), validate(createTaskSchema), controller.create);

router.get("/", controller.getAll);
router.get("/:id", controller.getById);
router.patch("/:id", validate(updateTaskSchema), controller.update);
router.delete("/:id", authorize(Role.PROJECT_MANAGER), controller.delete);

export default router;