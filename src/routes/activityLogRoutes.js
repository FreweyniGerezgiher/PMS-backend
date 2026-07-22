const express = require("express");
const activityLogController = require("../controllers/activityLogController");
const authMiddleware = require("../middlewares/authMiddleware");
const { requirePermission } = require("../middlewares/rbacMiddleware");

/**
 * @openapi
 * /api/v1/activity-logs:
 *   get:
 *     tags:
 *       - ActivityLogs
 *     summary: List activity logs
 *     description: Requires permission `report.view`.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 */

const router = express.Router();

router.use(authMiddleware);
router.get("/", requirePermission("report.view"), activityLogController.listActivityLogs);

module.exports = router;
