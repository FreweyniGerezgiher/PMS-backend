const express = require("express");
const authMiddleware = require("../middlewares/authMiddleware");
const { requirePermission } = require("../middlewares/rbacMiddleware");
const validateRequest = require("../middlewares/validateRequest");
const rbacAdminController = require("../controllers/rbacAdminController");
const {
  createRoleSchema,
  updateRoleSchema,
  setRolePermissionsSchema
} = require("../validators/rbacAdminValidator");

/**
 * @openapi
 * /api/v1/rbac/roles:
 *   get:
 *     tags:
 *       - RBAC
 *     summary: List roles
 *     description: Requires permission `rbac.manage`.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *   post:
 *     tags:
 *       - RBAC
 *     summary: Create role
 *     description: Requires permission `rbac.manage`.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/rbac/roles/{id}:
 *   patch:
 *     tags:
 *       - RBAC
 *     summary: Update role
 *     description: Requires permission `rbac.manage`.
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
 *       - RBAC
 *     summary: Delete role
 *     description: Requires permission `rbac.manage`.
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
 * /api/v1/rbac/permissions:
 *   get:
 *     tags:
 *       - RBAC
 *     summary: List permissions
 *     description: Requires permission `rbac.manage`.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 *
 * /api/v1/rbac/roles/{id}/permissions:
 *   get:
 *     tags:
 *       - RBAC
 *     summary: Get role permissions
 *     description: Requires permission `rbac.manage`.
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
 *   put:
 *     tags:
 *       - RBAC
 *     summary: Set role permissions
 *     description: Requires permission `rbac.manage`.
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

router.use(authMiddleware);
router.use(requirePermission("rbac.manage"));

router.get("/roles", rbacAdminController.listRoles);
router.post("/roles", validateRequest(createRoleSchema), rbacAdminController.createRole);
router.patch("/roles/:id", validateRequest(updateRoleSchema), rbacAdminController.updateRole);
router.delete("/roles/:id", rbacAdminController.deleteRole);

router.get("/permissions", rbacAdminController.listPermissions);
router.get("/roles/:id/permissions", rbacAdminController.getRolePermissions);
router.put("/roles/:id/permissions", validateRequest(setRolePermissionsSchema), rbacAdminController.setRolePermissions);

module.exports = router;
