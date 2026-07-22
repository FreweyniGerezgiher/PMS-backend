const rbacAdminService = require("../services/rbacAdminService");
const { ok } = require("../utils/response");
const { setActivityContext } = require("../utils/activityContext");

async function listRoles(req, res, next) {
  try {
    const roles = await rbacAdminService.listRoles(req.user);
    return ok(res, roles, "Roles fetched");
  } catch (err) {
    return next(err);
  }
}

async function createRole(req, res, next) {
  try {
    const role = await rbacAdminService.createRole(req.body, req.user);
    setActivityContext(res, { entity_type: "role", entity_id: role.id, action: "created", changes: { before: null, after: role } });
    return ok(res, role, "Role created", 201);
  } catch (err) {
    return next(err);
  }
}

async function updateRole(req, res, next) {
  try {
    const before = await rbacAdminService.getRoleById(Number(req.params.id), req.user);
    const role = await rbacAdminService.updateRole(Number(req.params.id), req.body, req.user);
    setActivityContext(res, { entity_type: "role", entity_id: role.id, action: "updated", changes: { before, after: role } });
    return ok(res, role, "Role updated");
  } catch (err) {
    return next(err);
  }
}

async function deleteRole(req, res, next) {
  try {
    const before = await rbacAdminService.getRoleById(Number(req.params.id), req.user);
    const result = await rbacAdminService.deleteRole(Number(req.params.id), req.user);
    setActivityContext(res, { entity_type: "role", entity_id: Number(req.params.id), action: "deleted", changes: { before, after: null } });
    return ok(res, result, "Role deleted");
  } catch (err) {
    return next(err);
  }
}

async function listPermissions(req, res, next) {
  try {
    const permissions = await rbacAdminService.listPermissions(req.user);
    return ok(res, permissions, "Permissions fetched");
  } catch (err) {
    return next(err);
  }
}

async function getRolePermissions(req, res, next) {
  try {
    const permissions = await rbacAdminService.getRolePermissions(Number(req.params.id), req.user);
    return ok(res, permissions, "Role permissions fetched");
  } catch (err) {
    return next(err);
  }
}

async function setRolePermissions(req, res, next) {
  try {
    const before = await rbacAdminService.getRolePermissions(Number(req.params.id), req.user);
    const permissions = await rbacAdminService.setRolePermissions(
      Number(req.params.id),
      req.body.permission_keys,
      req.user
    );

    setActivityContext(res, {
      entity_type: "role",
      entity_id: Number(req.params.id),
      action: "updated",
      changes: { before: { permissions: before }, after: { permissions } }
    });

    return ok(res, permissions, "Role permissions updated");
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listRoles,
  createRole,
  updateRole,
  deleteRole,
  listPermissions,
  getRolePermissions,
  setRolePermissions
};
