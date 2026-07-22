const express = require("express");
const reportController = require("../controllers/reportController");
const authMiddleware = require("../middlewares/authMiddleware");
const { requirePermission } = require("../middlewares/rbacMiddleware");
const validateRequest = require("../middlewares/validateRequest");
const { dateRangeSchema } = require("../validators/reportValidator");

/**
 * @openapi
 * /api/v1/reports/project-progress:
 *   get:
 *     tags:
 *       - Reports
 *     summary: Project progress report
 *     description: Requires permission `report.view`.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/reports/task-completion:
 *   get:
 *     tags:
 *       - Reports
 *     summary: Task completion by user
 *     description: Requires permission `report.view`.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/reports/task-completion-rates:
 *   get:
 *     tags:
 *       - Reports
 *     summary: Task completion rates by project and user
 *     description: Requires permission `report.view`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date-time
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/reports/tor-status:
 *   get:
 *     tags:
 *       - Reports
 *     summary: TOR status overview
 *     description: Requires permission `report.view`.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/reports/milestones:
 *   get:
 *     tags:
 *       - Reports
 *     summary: Milestone status summary
 *     description: Requires permission `report.view`.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/reports/project-progress/export:
 *   get:
 *     tags:
 *       - Reports
 *     summary: Export project progress report
 *     description: Requires permission `report.view`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: format
 *         required: true
 *         schema:
 *           type: string
 *           enum:
 *             - csv
 *             - pdf
 *     responses:
 *       '200':
 *         description: Report file
 *
 * /api/v1/reports/task-completion/export:
 *   get:
 *     tags:
 *       - Reports
 *     summary: Export task completion report
 *     description: Requires permission `report.view`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: format
 *         required: true
 *         schema:
 *           type: string
 *           enum:
 *             - csv
 *             - pdf
 *     responses:
 *       '200':
 *         description: Report file
 *
 * /api/v1/reports/tor-status/export:
 *   get:
 *     tags:
 *       - Reports
 *     summary: Export TOR status report
 *     description: Requires permission `report.view`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: format
 *         required: true
 *         schema:
 *           type: string
 *           enum:
 *             - csv
 *             - pdf
 *     responses:
 *       '200':
 *         description: Report file
 *
 * /api/v1/reports/milestones/export:
 *   get:
 *     tags:
 *       - Reports
 *     summary: Export milestone summary report
 *     description: Requires permission `report.view`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: format
 *         required: true
 *         schema:
 *           type: string
 *           enum:
 *             - csv
 *             - pdf
 *     responses:
 *       '200':
 *         description: Report file
 */

const router = express.Router();

router.use(authMiddleware);
router.get("/project-progress", requirePermission("report.view"), reportController.projectProgress);
router.get("/task-completion", requirePermission("report.view"), reportController.taskCompletion);
router.get(
	"/task-completion-rates",
	requirePermission("report.view"),
	(req, _res, next) => {
		req.body = req.query;
		next();
	},
	validateRequest(dateRangeSchema),
	reportController.taskCompletionRates
);
router.get("/tor-status", requirePermission("report.view"), reportController.torStatus);
router.get("/milestones", requirePermission("report.view"), reportController.milestones);
router.get("/project-progress/export", requirePermission("report.view"), reportController.exportProjectProgress);
router.get("/task-completion/export", requirePermission("report.view"), reportController.exportTaskCompletion);
router.get("/tor-status/export", requirePermission("report.view"), reportController.exportTorStatus);
router.get("/milestones/export", requirePermission("report.view"), reportController.exportMilestones);

module.exports = router;
