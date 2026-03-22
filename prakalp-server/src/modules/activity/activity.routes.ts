import { Router } from "express";
import type { Request, Response } from "express";
import { ActivityRepository } from "./activity.repository.ts";
import { assertParam } from "../../utils/assert.ts";

const router = Router();
const repo = new ActivityRepository();

/**
 * @openapi
 * /activity/{entity}/{entityId}:
 *   get:
 *     tags:
 *       - Activity
 *     summary:
 *       Get activity logs by entity
 *     description:
 *       Fetch activity logs for a given entity and entityId. Logs are returned in descending order of creation time and include user details.
 *     parameters:
 *       - in: path
 *         name: entity
 *         required: true
 *         schema:
 *           type: string
 *         description: Entity type (e.g., user, project, task)
 *         example: user
 *       - in: path
 *         name: entityId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the entity
 *         example: clxyz123
 *     responses:
 *       200:
 *         description: Activity logs fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         example: log123
 *                       action:
 *                         type: string
 *                         example: USER_CREATED
 *                       entity:
 *                         type: string
 *                         example: user
 *                       entityId:
 *                         type: string
 *                         example: clxyz123
 *                       userId:
 *                         type: string
 *                         example: user123
 *                       meta:
 *                         type: object
 *                         nullable: true
 *                         additionalProperties: true
 *                         example: { "oldRole": "USER", "newRole": "ADMIN" }
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                         example: 2026-03-21T10:00:00.000Z
 *                       user:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                             example: user123
 *                           name:
 *                             type: string
 *                             example: John Doe
 *                           email:
 *                             type: string
 *                             example: john@example.com
 *                           role:
 *                             type: string
 *                             enum: [USER, PROJECT_MANAGER, ADMIN]
 *                             example: ADMIN
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *                             example: 2026-03-21T10:00:00.000Z
 *                           updatedAt:
 *                             type: string
 *                             format: date-time
 *                             example: 2026-03-21T10:00:00.000Z
 *       400:
 *         description: Invalid entity or entityId
 *       500:
 *         description: Internal server error
 */
router.get("/:entity/:entityId", async (req: Request, res: Response) => {
  assertParam(req.params["entity"], "entity");
  assertParam(req.params["entityId"], "entityId");

  const logs = await repo.findByEntity(
    req.params["entity"] as string,
    req.params["entityId"] as string
  );

  res.json({
    success: true,
    data: logs
  });
});

export default router;