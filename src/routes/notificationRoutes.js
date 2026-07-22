const express = require("express");
const notificationController = require("../controllers/notificationController");
const authMiddleware = require("../middlewares/authMiddleware");
const validateRequest = require("../middlewares/validateRequest");
const { requirePermission } = require("../middlewares/rbacMiddleware");
const { createNotificationSchema } = require("../validators/notificationValidator");

/**
 * @openapi
 * /api/v1/notifications:
 *   post:
 *     tags:
 *       - Notifications
 *     summary: Create notification
 *     description: Requires permission `user.edit`.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateNotificationRequest'
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *   get:
 *     tags:
 *       - Notifications
 *     summary: List my notifications
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/notifications/unread-count:
 *   get:
 *     tags:
 *       - Notifications
 *     summary: Get unread notification count
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/notifications/{id}/read:
 *   patch:
 *     tags:
 *       - Notifications
 *     summary: Mark one notification as read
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
 * /api/v1/notifications/read-all:
 *   patch:
 *     tags:
 *       - Notifications
 *     summary: Mark all notifications as read
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 */

const router = express.Router();

router.use(authMiddleware);

router.post(
	"/",
	requirePermission("notification.create"),
	validateRequest(createNotificationSchema),
	notificationController.createNotification
);
router.get("/", requirePermission("notification.view"), notificationController.listMyNotifications);
router.get("/unread-count", requirePermission("notification.view"), notificationController.unreadCount);
router.patch("/:id/read", requirePermission("notification.view"), notificationController.markRead);
router.patch("/read-all", requirePermission("notification.view"), notificationController.markAllRead);

module.exports = router;
