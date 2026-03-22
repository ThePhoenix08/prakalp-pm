import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware.ts";
import { CommentsController } from "./comment.controller.ts";
import { validate } from "../../middlewares/validate.middleware.ts";
import { createCommentSchema, updateCommentSchema } from "./comment.schema.ts";

const router = Router();
const controller = new CommentsController();

router.use(authenticate);
/**
 * @swagger
 * /comments:
 *   post:
 *     summary: Add comment to task
 *     tags: [Comments]
 *     security:
 *       - bearerAuth: []
 */
router.post("/", validate(createCommentSchema), controller.create);

router.get("/task/:taskId", controller.getByTask);
router.patch("/:id", validate(updateCommentSchema), controller.update);
router.delete("/:id", controller.delete);

export default router;