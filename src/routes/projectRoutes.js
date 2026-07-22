const express = require("express");
const projectController = require("../controllers/projectController");
const authMiddleware = require("../middlewares/authMiddleware");
const validateRequest = require("../middlewares/validateRequest");
const { requirePermission } = require("../middlewares/rbacMiddleware");
const { requireProjectRead, requireProjectManager } = require("../middlewares/projectAccessMiddleware");
const {
  createProjectSchema,
  updateProjectSchema,
  addProjectMemberSchema
} = require("../validators/projectValidator");

const router = express.Router();

/**
 * @openapi
 * /api/v1/projects:
 *   post:
 *     tags:
 *       - Projects
 *     summary: Create project
 *     description: Requires permission `project.create`.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateProjectRequest'
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *   get:
 *     tags:
 *       - Projects
 *     summary: List accessible projects
 *     description: Requires permission `project.view`. Non-admin users only see projects they own or are members of.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/projects/{id}:
 *   get:
 *     tags:
 *       - Projects
 *     summary: Get project
 *     description: Requires permission `project.view`.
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
 *       - Projects
 *     summary: Update project
 *     description: Requires permission `project.edit`.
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
 *             $ref: '#/components/schemas/UpdateProjectRequest'
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *   delete:
 *     tags:
 *       - Projects
 *     summary: Archive project
 *     description: Requires permission `project.delete`.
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
 * /api/v1/projects/{id}/members:
 *   post:
 *     tags:
 *       - Projects
 *     summary: Add or update a project member
 *     description: Requires permission `project.edit`.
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
 *             $ref: '#/components/schemas/AddProjectMemberRequest'
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/projects/{id}/members/{userId}:
 *   delete:
 *     tags:
 *       - Projects
 *     summary: Remove a project member
 *     description: Requires permission `project.edit`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/projects/{id}/dashboard:
 *   get:
 *     tags:
 *       - Projects
 *     summary: Project dashboard
 *     description: Requires permission `project.view`.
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
 */

router.use(authMiddleware);

router.post("/", requirePermission("project.create"), validateRequest(createProjectSchema), projectController.createProject);
router.get("/", requirePermission("project.view"), projectController.listProjects);
router.get("/:id", requirePermission("project.view"), requireProjectRead("id"), projectController.getProject);
router.patch(
  "/:id",
  requirePermission("project.edit"),
  requireProjectManager("id"),
  validateRequest(updateProjectSchema),
  projectController.updateProject
);
router.delete("/:id", requirePermission("project.delete"), requireProjectManager("id"), projectController.archiveProject);

router.post(
  "/:id/members",
  requirePermission("project.edit"),
  requireProjectManager("id"),
  validateRequest(addProjectMemberSchema),
  projectController.addMember
);
router.delete(
  "/:id/members/:userId",
  requirePermission("project.edit"),
  requireProjectManager("id"),
  projectController.removeMember
);
router.get("/:id/dashboard", requirePermission("project.view"), requireProjectRead("id"), projectController.dashboard);

module.exports = router;
