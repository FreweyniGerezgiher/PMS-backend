const express = require("express");
const authMiddleware = require("../middlewares/authMiddleware");
const validateRequest = require("../middlewares/validateRequest");
const upload = require("../middlewares/uploadMiddleware");
const { requirePermission } = require("../middlewares/rbacMiddleware");
const { uploadRateLimiter } = require("../middlewares/rateLimitMiddleware");

const torController = require("../controllers/torController");
const taskController = require("../controllers/taskController");
const commentController = require("../controllers/commentController");
const attachmentController = require("../controllers/attachmentController");
const labelController = require("../controllers/labelController");
const milestoneController = require("../controllers/milestoneController");
const userController = require("../controllers/userController");

const { createTorSchema, updateTorSchema, transitionSchema } = require("../validators/torValidator");
const {
  createTaskSchema,
  updateTaskSchema,
  createSubtaskSchema,
  updateSubtaskSchema,
  assignTaskSchema
} = require("../validators/taskValidator");
const { createCommentSchema, updateCommentSchema } = require("../validators/commentValidator");
const { createAttachmentSchema } = require("../validators/attachmentValidator");
const { createLabelSchema, updateLabelSchema } = require("../validators/labelValidator");
const { createMilestoneSchema, updateMilestoneSchema } = require("../validators/milestoneValidator");

/**
 * @openapi
 * /api/v1/profile/avatar:
 *   post:
 *     tags:
 *       - Users
 *     summary: Upload my avatar (timeline alias)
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
 * /api/v1/projects/{projectId}/tor:
 *   post:
 *     tags:
 *       - TOR
 *     summary: Create TOR
 *     description: Requires permission `tor.create`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateTorRequest'
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *   get:
 *     tags:
 *       - TOR
 *     summary: Get project TOR
 *     description: Requires permission `tor.view`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/tor/{id}:
 *   patch:
 *     tags:
 *       - TOR
 *     summary: Update TOR
 *     description: Requires permission `tor.create`.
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
 *             $ref: '#/components/schemas/UpdateTorRequest'
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/tor/{id}/submit:
 *   post:
 *     tags:
 *       - TOR
 *     summary: Submit TOR
 *     description: Requires permission `tor.review`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TorTransitionRequest'
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/tor/{id}/review:
 *   post:
 *     tags:
 *       - TOR
 *     summary: Move TOR to under review
 *     description: Requires permission `tor.review`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TorTransitionRequest'
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/tor/{id}/request-revision:
 *   post:
 *     tags:
 *       - TOR
 *     summary: Request TOR revision
 *     description: Requires permission `tor.review`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TorTransitionRequest'
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/tor/{id}/approve:
 *   post:
 *     tags:
 *       - TOR
 *     summary: Approve TOR
 *     description: Requires permission `tor.review`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TorTransitionRequest'
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/tor/{id}/reject:
 *   post:
 *     tags:
 *       - TOR
 *     summary: Reject TOR
 *     description: Requires permission `tor.review`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TorTransitionRequest'
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/tor/{id}/versions:
 *   get:
 *     tags:
 *       - TOR
 *     summary: List TOR versions
 *     description: Requires permission `tor.view`.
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
 * /api/v1/tor/{id}/file:
 *   post:
 *     tags:
 *       - TOR
 *     summary: Upload TOR file
 *     description: Requires permission `tor.create`.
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
 * /api/v1/projects/{projectId}/tasks:
 *   post:
 *     tags:
 *       - Tasks
 *     summary: Create task
 *     description: Requires permission `task.create`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateTaskRequest'
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *   get:
 *     tags:
 *       - Tasks
 *     summary: List project tasks
 *     description: Requires permission `task.view`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/projects/{projectId}/tasks/kanban:
 *   get:
 *     tags:
 *       - Tasks
 *     summary: List project tasks (kanban)
 *     description: Requires permission `task.view`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/projects/{projectId}/tasks/calendar:
 *   get:
 *     tags:
 *       - Tasks
 *     summary: List project tasks (calendar)
 *     description: Requires permission `task.view`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/tasks/{id}:
 *   get:
 *     tags:
 *       - Tasks
 *     summary: Get task
 *     description: Requires permission `task.view`.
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
 *       - Tasks
 *     summary: Update task
 *     description: Requires permission `task.edit`.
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
 *             $ref: '#/components/schemas/UpdateTaskRequest'
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *   delete:
 *     tags:
 *       - Tasks
 *     summary: Delete task
 *     description: Requires permission `task.delete`.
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
 * /api/v1/tasks/{id}/subtasks:
 *   post:
 *     tags:
 *       - Tasks
 *     summary: Create subtask
 *     description: Requires permission `task.edit`.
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
 *             $ref: '#/components/schemas/CreateSubtaskRequest'
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/tasks/subtasks/{id}:
 *   patch:
 *     tags:
 *       - Tasks
 *     summary: Update subtask
 *     description: Requires permission `task.edit`.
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
 *             $ref: '#/components/schemas/UpdateSubtaskRequest'
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *   delete:
 *     tags:
 *       - Tasks
 *     summary: Delete subtask
 *     description: Requires permission `task.edit`.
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
 * /api/v1/tasks/{id}/assignees:
 *   post:
 *     tags:
 *       - Tasks
 *     summary: Assign task
 *     description: Requires permission `task.edit`.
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
 *             $ref: '#/components/schemas/AssignTaskRequest'
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/tasks/{id}/assignees/{userId}:
 *   delete:
 *     tags:
 *       - Tasks
 *     summary: Unassign task
 *     description: Requires permission `task.edit`.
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
 * /api/v1/tasks/{taskId}/comments:
 *   post:
 *     tags:
 *       - Comments
 *     summary: Create comment
 *     description: Requires permission `comment.create`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateCommentRequest'
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *   get:
 *     tags:
 *       - Comments
 *     summary: List comments
 *     description: Requires permission `comment.view`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/tasks/{taskId}/comments/{id}:
 *   patch:
 *     tags:
 *       - Comments
 *     summary: Update comment (task-scoped alias)
 *     description: Requires permission `comment.edit`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: integer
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
 *             $ref: '#/components/schemas/UpdateCommentRequest'
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *   delete:
 *     tags:
 *       - Comments
 *     summary: Delete comment (task-scoped alias)
 *     description: Requires permission `comment.delete`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/comments/{id}:
 *   patch:
 *     tags:
 *       - Comments
 *     summary: Update comment
 *     description: Requires permission `comment.edit`.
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
 *             $ref: '#/components/schemas/UpdateCommentRequest'
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *   delete:
 *     tags:
 *       - Comments
 *     summary: Delete comment
 *     description: Requires permission `comment.delete`.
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
 * /api/v1/attachments:
 *   post:
 *     tags:
 *       - Attachments
 *     summary: Upload attachment
 *     description: Requires permission `attachment.upload`. Provide `task_id` or `comment_id`.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               task_id:
 *                 type: integer
 *                 nullable: true
 *               comment_id:
 *                 type: integer
 *                 nullable: true
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/tasks/{taskId}/attachments:
 *   post:
 *     tags:
 *       - Attachments
 *     summary: Upload attachment to a task
 *     description: Requires permission `attachment.upload`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: integer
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
 * /api/v1/comments/{commentId}/attachments:
 *   post:
 *     tags:
 *       - Attachments
 *     summary: Upload attachment to a comment
 *     description: Requires permission `attachment.upload`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: commentId
 *         required: true
 *         schema:
 *           type: integer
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
 * /api/v1/attachments/{id}:
 *   get:
 *     tags:
 *       - Attachments
 *     summary: Get attachment
 *     description: Requires permission `attachment.view`.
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
 *   delete:
 *     tags:
 *       - Attachments
 *     summary: Delete attachment
 *     description: Requires permission `attachment.delete`.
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
 * /api/v1/projects/{projectId}/labels:
 *   post:
 *     tags:
 *       - Labels
 *     summary: Create label
 *     description: Requires permission `label.manage`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateLabelRequest'
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *   get:
 *     tags:
 *       - Labels
 *     summary: List labels
 *     description: Requires permission `label.view`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/labels/{id}:
 *   patch:
 *     tags:
 *       - Labels
 *     summary: Update label
 *     description: Requires permission `label.manage`.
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
 *             $ref: '#/components/schemas/UpdateLabelRequest'
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *   delete:
 *     tags:
 *       - Labels
 *     summary: Delete label
 *     description: Requires permission `label.manage`.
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
 * /api/v1/tasks/{taskId}/labels/{labelId}:
 *   post:
 *     tags:
 *       - Labels
 *     summary: Attach label to task
 *     description: Requires permission `label.manage`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: labelId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *   delete:
 *     tags:
 *       - Labels
 *     summary: Remove label from task
 *     description: Requires permission `label.manage`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: labelId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/projects/{projectId}/milestones:
 *   post:
 *     tags:
 *       - Milestones
 *     summary: Create milestone
 *     description: Requires permission `milestone.manage`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateMilestoneRequest'
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *   get:
 *     tags:
 *       - Milestones
 *     summary: List milestones
 *     description: Requires permission `milestone.view`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/milestones/{id}:
 *   patch:
 *     tags:
 *       - Milestones
 *     summary: Update milestone
 *     description: Requires permission `milestone.manage`.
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
 *             $ref: '#/components/schemas/UpdateMilestoneRequest'
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *   delete:
 *     tags:
 *       - Milestones
 *     summary: Delete milestone
 *     description: Requires permission `milestone.manage`.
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
 * /api/v1/milestones/{id}/achieve:
 *   patch:
 *     tags:
 *       - Milestones
 *     summary: Achieve milestone
 *     description: Requires permission `milestone.manage`.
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

const router = express.Router();

const {
  requireProjectRead,
  requireProjectContributor,
  requireProjectManager
} = require("../middlewares/projectAccessMiddleware");

router.use(authMiddleware);

// Profile aliases (timeline contract)
router.post(
  "/profile/avatar",
  requirePermission("profile.avatar.upload"),
  uploadRateLimiter,
  upload.single("file"),
  userController.uploadMyAvatar
);

// TOR aliases
router.post(
  "/projects/:projectId/tor",
  requirePermission("tor.create"),
  requireProjectManager("projectId"),
  validateRequest(createTorSchema),
  torController.createTor
);
router.get(
  "/projects/:projectId/tor",
  requirePermission("tor.view"),
  requireProjectRead("projectId"),
  torController.getProjectTor
);
router.patch("/tor/:id", requirePermission("tor.create"), validateRequest(updateTorSchema), torController.updateTor);
router.post("/tor/:id/submit", requirePermission("tor.review"), validateRequest(transitionSchema), torController.submitTor);
router.post("/tor/:id/review", requirePermission("tor.review"), validateRequest(transitionSchema), torController.reviewTor);
router.post("/tor/:id/request-revision", requirePermission("tor.review"), validateRequest(transitionSchema), torController.requestRevision);
router.post("/tor/:id/approve", requirePermission("tor.review"), validateRequest(transitionSchema), torController.approveTor);
router.post("/tor/:id/reject", requirePermission("tor.review"), validateRequest(transitionSchema), torController.rejectTor);
router.get("/tor/:id/versions", requirePermission("tor.view"), torController.listVersions);
router.post("/tor/:id/file", requirePermission("tor.create"), uploadRateLimiter, upload.single("file"), torController.uploadTorFile);

// Task aliases
router.post(
  "/projects/:projectId/tasks",
  requirePermission("task.create"),
  requireProjectManager("projectId"),
  validateRequest(createTaskSchema),
  taskController.createTask
);
router.get(
  "/projects/:projectId/tasks",
  requirePermission("task.view"),
  requireProjectRead("projectId"),
  taskController.listProjectTasks
);
router.get(
  "/projects/:projectId/tasks/kanban",
  requirePermission("task.view"),
  requireProjectRead("projectId"),
  taskController.listProjectTasksKanban
);
router.get(
  "/projects/:projectId/tasks/calendar",
  requirePermission("task.view"),
  requireProjectRead("projectId"),
  taskController.listProjectTasksCalendar
);
router.get("/tasks/:id", requirePermission("task.view"), taskController.getTask);
router.patch("/tasks/:id", requirePermission("task.edit"), validateRequest(updateTaskSchema), taskController.updateTask);
router.delete("/tasks/:id", requirePermission("task.delete"), taskController.deleteTask);
router.post("/tasks/:id/subtasks", requirePermission("task.edit"), validateRequest(createSubtaskSchema), taskController.createSubtask);
router.patch("/tasks/subtasks/:id", requirePermission("task.edit"), validateRequest(updateSubtaskSchema), taskController.updateSubtask);
router.delete("/tasks/subtasks/:id", requirePermission("task.edit"), taskController.deleteSubtask);
router.post("/tasks/:id/assignees", requirePermission("task.assign"), validateRequest(assignTaskSchema), taskController.assignTask);
router.delete("/tasks/:id/assignees/:userId", requirePermission("task.assign"), taskController.unassignTask);

// Comment aliases
router.post("/tasks/:taskId/comments", requirePermission("comment.create"), validateRequest(createCommentSchema), commentController.createComment);
router.get("/tasks/:taskId/comments", requirePermission("comment.view"), commentController.listComments);
// Timeline-compatible aliases (comment id scoped under task)
router.patch(
  "/tasks/:taskId/comments/:id",
  requirePermission("comment.edit"),
  validateRequest(updateCommentSchema),
  commentController.updateComment
);
router.delete(
  "/tasks/:taskId/comments/:id",
  requirePermission("comment.delete"),
  commentController.deleteComment
);
router.patch("/comments/:id", requirePermission("comment.edit"), validateRequest(updateCommentSchema), commentController.updateComment);
router.delete("/comments/:id", requirePermission("comment.delete"), commentController.deleteComment);

// Attachment aliases
// Timeline contract: POST /attachments (task_id or comment_id in body)
router.post(
  "/attachments",
  requirePermission("attachment.upload"),
  uploadRateLimiter,
  upload.single("file"),
  validateRequest(createAttachmentSchema),
  attachmentController.createAttachment
);
// Convenience alias: task-scoped upload
router.post("/tasks/:taskId/attachments", requirePermission("attachment.upload"), (req, _res, next) => {
  req.body.task_id = Number(req.params.taskId);
  next();
}, uploadRateLimiter, upload.single("file"), validateRequest(createAttachmentSchema), attachmentController.createAttachment);
// Convenience alias: comment-scoped upload
router.post(
  "/comments/:commentId/attachments",
  requirePermission("attachment.upload"),
  (req, _res, next) => {
    req.body.comment_id = Number(req.params.commentId);
    next();
  },
  uploadRateLimiter,
  upload.single("file"),
  validateRequest(createAttachmentSchema),
  attachmentController.createAttachment
);

// Timeline contract: GET(download/meta) and DELETE
router.get("/attachments/:id", requirePermission("attachment.view"), attachmentController.getAttachment);
router.delete("/attachments/:id", requirePermission("attachment.delete"), attachmentController.deleteAttachment);

// Label aliases
router.post("/projects/:projectId/labels", requirePermission("label.manage"), (req, _res, next) => {
  req.body.project_id = Number(req.params.projectId);
  next();
}, requireProjectManager("projectId"), validateRequest(createLabelSchema), labelController.createLabel);
router.get(
  "/projects/:projectId/labels",
  requirePermission("label.view"),
  requireProjectRead("projectId"),
  labelController.listProjectLabels
);
router.patch("/labels/:id", requirePermission("label.manage"), validateRequest(updateLabelSchema), labelController.updateLabel);
router.delete("/labels/:id", requirePermission("label.manage"), labelController.deleteLabel);
router.post("/tasks/:taskId/labels/:labelId", requirePermission("label.manage"), labelController.attachLabel);
router.delete("/tasks/:taskId/labels/:labelId", requirePermission("label.manage"), labelController.removeLabel);

// Milestone aliases
router.post(
  "/projects/:projectId/milestones",
  requirePermission("milestone.manage"),
  requireProjectManager("projectId"),
  validateRequest(createMilestoneSchema),
  milestoneController.createMilestone
);
router.get(
  "/projects/:projectId/milestones",
  requirePermission("milestone.view"),
  requireProjectRead("projectId"),
  milestoneController.listMilestones
);
router.patch("/milestones/:id", requirePermission("milestone.manage"), validateRequest(updateMilestoneSchema), milestoneController.updateMilestone);
router.delete("/milestones/:id", requirePermission("milestone.manage"), milestoneController.deleteMilestone);
router.patch("/milestones/:id/achieve", requirePermission("milestone.manage"), milestoneController.achieveMilestone);

module.exports = router;
