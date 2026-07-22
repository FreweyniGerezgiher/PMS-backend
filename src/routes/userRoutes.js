const express = require("express");
const userController = require("../controllers/userController");
const authMiddleware = require("../middlewares/authMiddleware");
const { requirePermission } = require("../middlewares/rbacMiddleware");
const validateRequest = require("../middlewares/validateRequest");
const upload = require("../middlewares/uploadMiddleware");
const { uploadRateLimiter } = require("../middlewares/rateLimitMiddleware");
const {
	createUserSchema,
	updateUserSchema,
	updateProfileSchema,
	assignRoleSchema
} = require("../validators/userValidator");

/**
 * @openapi
 * /api/v1/users/profile/me:
 *   get:
 *     tags:
 *       - Users
 *     summary: Get my profile
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *   patch:
 *     tags:
 *       - Users
 *     summary: Update my profile
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateProfileRequest'
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/users/profile/avatar:
 *   post:
 *     tags:
 *       - Users
 *     summary: Upload my avatar
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/users/profile/me/tasks:
 *   get:
 *     tags:
 *       - Users
 *     summary: List my tasks
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/users/profile/me/projects:
 *   get:
 *     tags:
 *       - Users
 *     summary: List my projects
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/users:
 *   get:
 *     tags:
 *       - Users
 *     summary: List users
 *     description: Requires permission `user.view`.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *   post:
 *     tags:
 *       - Users
 *     summary: Create user
 *     description: Requires permission `user.create`.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateUserRequest'
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/users/{id}:
 *   get:
 *     tags:
 *       - Users
 *     summary: Get user
 *     description: Requires permission `user.view`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *   patch:
 *     tags:
 *       - Users
 *     summary: Update user
 *     description: Requires permission `user.edit`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateUserRequest'
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *   delete:
 *     tags:
 *       - Users
 *     summary: Delete user
 *     description: Requires permission `user.delete`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/users/{id}/role:
 *   patch:
 *     tags:
 *       - Users
 *     summary: Assign role
 *     description: Requires permission `user.assign_role`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AssignRoleRequest'
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 */

const router = express.Router();

		router.use(authMiddleware);
		router.get("/profile/me", requirePermission("profile.view"), userController.getMyProfile);
		router.patch(
			"/profile/me",
			requirePermission("profile.edit"),
			validateRequest(updateProfileSchema),
			userController.updateMyProfile
		);
		router.post(
			"/profile/avatar",
			requirePermission("profile.avatar.upload"),
			uploadRateLimiter,
			upload.single("file"),
			userController.uploadMyAvatar
		);
		router.get("/profile/me/tasks", requirePermission("task.view"), userController.getMyTasks);
		router.get("/profile/me/projects", requirePermission("project.view"), userController.getMyProjects);

		router.get("/", requirePermission("user.view"), userController.listUsers);
		router.post("/", requirePermission("user.create"), validateRequest(createUserSchema), userController.createUser);
		router.get("/:id", requirePermission("user.view"), userController.getUser);
		router.patch("/:id", requirePermission("user.edit"), validateRequest(updateUserSchema), userController.updateUser);

		router.patch("/:id/role", requirePermission("user.assign_role"), validateRequest(assignRoleSchema), userController.updateUserRole);
		router.delete("/:id", requirePermission("user.delete"), userController.deleteUser);

module.exports = router;