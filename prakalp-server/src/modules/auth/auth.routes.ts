import { Router } from "express";
import { AuthController } from "./auth.controller.ts";
import { authenticate } from "../../middlewares/auth.middleware.ts";
import { validate } from "../../middlewares/validate.middleware.ts";
import { bulkRoleUpdateSchema, bulkUserDeleteSchema, loginSchema, registerSchema } from "./auth.schema.ts";
import { authorize } from "../../middlewares/rbac.middleware.ts";
import { Role } from "@prisma/client";

const router = Router();
const controller = new AuthController();

/**
 * @openapi
 * /auth/register:
 *   post:
 *     tags:
 *       - Auth
 *     summary:
 *       Register a new user
 *     description:
 *       Creates a new user account and returns user details. A JWT token is also returned in the Authorization header.
 *     requestBody:
 *       required: true
 *       content:
 *         application/x-www-form-urlencoded:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: John Doe
 *               email:
 *                 type: string
 *                 format: email
 *                 example: john@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: strongPassword123
 *               role:
 *                 type: string
 *                 enum: [USER, PROJECT_MANAGER, ADMIN]
 *                 example: USER
 *     responses:
 *       201:
 *         description: User registered successfully
 *         headers:
 *           Authorization:
 *             description: JWT token for authenticated requests
 *             schema:
 *               type: string
 *               example: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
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
 *                   example: User registered successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: clxyz123
 *                     name:
 *                       type: string
 *                       example: John Doe
 *                     email:
 *                       type: string
 *                       example: john@example.com
 *                     role:
 *                       type: string
 *                       enum: [USER, PROJECT_MANAGER, ADMIN]
 *                       example: USER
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
 *       409:
 *         description: User already exists
 *       500:
 *         description: Internal server error
 */
router.post("/register", validate(registerSchema), controller.register);

/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags:
 *       - Auth
 *     summary:
 *       Login user
 *     description:
 *       Authenticates a user using email and password. Returns user details and a JWT token in the Authorization header.
 *     requestBody:
 *       required: true
 *       content:
 *         application/x-www-form-urlencoded:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: john@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: strongPassword123
 *     responses:
 *       200:
 *         description: User logged in successfully
 *         headers:
 *           Authorization:
 *             description: JWT token for authenticated requests
 *             schema:
 *               type: string
 *               example: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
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
 *                   example: User logged in successfully.
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: clxyz123
 *                     name:
 *                       type: string
 *                       example: John Doe
 *                     email:
 *                       type: string
 *                       example: john@example.com
 *                     role:
 *                       type: string
 *                       enum: [USER, PROJECT_MANAGER, ADMIN]
 *                       example: USER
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
 *         description: Invalid credentials
 *       500:
 *         description: Internal server error
 */
router.post("/login", validate(loginSchema), controller.login);

/**
 * @openapi
 * /auth/me:
 *   get:
 *     tags:
 *       - Auth
 *     summary:
 *       Get current user profile
 *     description:
 *       Returns the authenticated user's profile information.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile fetched successfully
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
 *                   example: User profile fetched successfully.
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: clxyz123
 *                     name:
 *                       type: string
 *                       example: John Doe
 *                     email:
 *                       type: string
 *                       example: john@example.com
 *                     role:
 *                       type: string
 *                       enum: [USER, PROJECT_MANAGER, ADMIN]
 *                       example: USER
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                       example: 2026-03-21T10:00:00.000Z
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *                       example: 2026-03-21T10:00:00.000Z
 *       401:
 *         description: Unauthorized (invalid or missing token)
 *       500:
 *         description: Internal server error
 */
router.get("/me", authenticate, controller.getProfile);

/**
 * @openapi
 * /auth/users:
 *   get:
 *     tags:
 *       - User
 *     summary:
 *       Get all users (Admin only)
 *     description:
 *       Fetch a list of users. Requires ADMIN role. Returns an empty array if no users are found.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         required: false
 *         description: Filter users by name
 *       - in: query
 *         name: email
 *         schema:
 *           type: string
 *         required: false
 *         description: Filter users by email
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [USER, PROJECT_MANAGER, ADMIN]
 *         required: false
 *         description: Filter users by role
 *     responses:
 *       200:
 *         description: Users fetched successfully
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
 *                   example: User fetched successfully.
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         example: clxyz123
 *                       name:
 *                         type: string
 *                         example: John Doe
 *                       email:
 *                         type: string
 *                         example: john@example.com
 *                       role:
 *                         type: string
 *                         enum: [USER, PROJECT_MANAGER, ADMIN]
 *                         example: USER
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                         example: 2026-03-21T10:00:00.000Z
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *                         example: 2026-03-21T10:00:00.000Z
 *       400:
 *         description: Invalid query params OR no users found
 *       401:
 *         description: Unauthorized (missing/invalid token)
 *       403:
 *         description: Forbidden (ADMIN role required)
 *       500:
 *         description: Internal server error
 */
router.get("/users", authenticate, authorize(Role.ADMIN), controller.getManyUsers);

/**
 * @openapi
 * /auth/users/{id}:
 *   get:
 *     tags:
 *       - User
 *     summary:
 *       Get user by ID
 *     description:
 *       Fetch a single user by their ID. Requires authentication.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user to fetch
 *         example: clxyz123
 *     responses:
 *       200:
 *         description: User fetched successfully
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
 *                   example: User fetched successfully.
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: clxyz123
 *                     name:
 *                       type: string
 *                       example: John Doe
 *                     email:
 *                       type: string
 *                       example: john@example.com
 *                     role:
 *                       type: string
 *                       enum: [USER, PROJECT_MANAGER, ADMIN]
 *                       example: USER
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                       example: 2026-03-21T10:00:00.000Z
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *                       example: 2026-03-21T10:00:00.000Z
 *       400:
 *         description: Invalid user ID
 *       401:
 *         description: Unauthorized (missing/invalid token)
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */
router.get("/users/:id", authenticate, controller.getUser);

/**
 * @openapi
 * /auth/users/{id}/role:
 *   patch:
 *     tags:
 *       - User
 *     summary:
 *       Update user role (Admin only)
 *     description:
 *       Allows an ADMIN to update the role of a user.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user whose role is to be updated
 *         example: clxyz123
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - role
 *             properties:
 *               role:
 *                 type: string
 *                 enum: [USER, PROJECT_MANAGER, ADMIN]
 *                 example: ADMIN
 *     responses:
 *       200:
 *         description: User role updated successfully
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
 *                   example: User role updated from USER to ADMIN
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: clxyz123
 *                     name:
 *                       type: string
 *                       example: John Doe
 *                     email:
 *                       type: string
 *                       example: john@example.com
 *                     role:
 *                       type: string
 *                       enum: [USER, PROJECT_MANAGER, ADMIN]
 *                       example: ADMIN
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                       example: 2026-03-21T10:00:00.000Z
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *                       example: 2026-03-21T10:00:00.000Z
 *       400:
 *         description: Invalid request (missing/invalid role or ID)
 *       401:
 *         description: Unauthorized (missing/invalid token)
 *       403:
 *         description: Forbidden (ADMIN role required)
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */
router.patch("/users/:id/role", authenticate, authorize(Role.ADMIN), controller.updateUserRole);

/**
 * @openapi
 * /auth/users/{id}:
 *   delete:
 *     tags:
 *       - User
 *     summary:
 *       Delete user (Admin only)
 *     description:
 *       Allows an ADMIN to delete a user account by ID.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user to delete
 *         example: clxyz123
 *     responses:
 *       200:
 *         description: User deleted successfully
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
 *                   example: User deleted successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: clxyz123
 *       400:
 *         description: Invalid user ID
 *       401:
 *         description: Unauthorized (missing/invalid token)
 *       403:
 *         description: Forbidden (ADMIN role required)
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */
router.delete("/users/:id", authenticate, authorize(Role.ADMIN), controller.deleteUser);

/**
 * @openapi
 * /auth/bulk/users/role:
 *   patch:
 *     tags:
 *       - User
 *     summary:
 *       Bulk update user roles (Admin only)
 *     description:
 *       Allows an ADMIN to update roles for multiple users at once.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userIds
 *               - role
 *             properties:
 *               userIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: List of user IDs to update
 *                 example: ["clx1", "clx2", "clx3"]
 *               role:
 *                 type: string
 *                 enum: [USER, PROJECT_MANAGER, ADMIN]
 *                 example: PROJECT_MANAGER
 *     responses:
 *       200:
 *         description: Roles updated successfully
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
 *                   example: Updated 3 users' role
 *                 data:
 *                   type: object
 *                   properties:
 *                     count:
 *                       type: integer
 *                       example: 3
 *       400:
 *         description: Invalid request body
 *       401:
 *         description: Unauthorized (missing/invalid token)
 *       403:
 *         description: Forbidden (ADMIN role required)
 *       500:
 *         description: Internal server error
 */
router.patch("/bulk/users/role", authenticate, authorize(Role.ADMIN), validate(bulkRoleUpdateSchema), controller.updateBulkRoles)

/**
 * @openapi
 * /auth/bulk/users:
 *   delete:
 *     tags:
 *       - User
 *     summary:
 *       Bulk delete users (Admin only)
 *     description:
 *       Allows an ADMIN to permanently delete multiple users at once.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userIds
 *             properties:
 *               userIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: List of user IDs to delete
 *                 example: ["clx1", "clx2", "clx3"]
 *     responses:
 *       200:
 *         description: Users deleted successfully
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
 *                   example: Permanently deleted 3 users
 *                 data:
 *                   type: object
 *                   properties:
 *                     count:
 *                       type: integer
 *                       example: 3
 *       400:
 *         description: Invalid request body
 *       401:
 *         description: Unauthorized (missing/invalid token)
 *       403:
 *         description: Forbidden (ADMIN role required)
 *       500:
 *         description: Internal server error
 */
router.delete("/bulk/users", authenticate, authorize(Role.ADMIN), validate(bulkUserDeleteSchema), controller.deleteBulkUsers)

export default router;