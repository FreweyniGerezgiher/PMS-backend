const db = require("../config/db");
const { assertPermission } = require("./rbacService");
const { NotFoundError, ValidationError } = require("../utils/errors");

async function listRoles(actor) {
  await assertPermission(actor, "rbac.manage");
  return db("roles").select("id", "name", "created_at", "updated_at").orderBy("id", "asc");
}

async function createRole(payload, actor) {
  await assertPermission(actor, "rbac.manage");

  const existing = await db("roles").where({ name: payload.name }).first("id");
  if (existing) {
    throw new ValidationError("Role name already exists");
  }

  const [id] = await db("roles").insert({ name: payload.name });
  return db("roles").where({ id }).first("id", "name", "created_at", "updated_at");
}

async function getRoleById(id, actor) {
  await assertPermission(actor, "rbac.manage");

  const role = await db("roles").where({ id }).first("id", "name", "created_at", "updated_at");
  if (!role) {
    throw new NotFoundError("Role not found");
  }
  return role;
}

async function updateRole(id, payload, actor) {
  await assertPermission(actor, "rbac.manage");

  const role = await db("roles").where({ id }).first("id", "name");
  if (!role) {
    throw new NotFoundError("Role not found");
  }

  if (role.name === "admin") {
    throw new ValidationError("Admin role cannot be renamed");
  }

  await db("roles").where({ id }).update({ name: payload.name, updated_at: db.fn.now() });
  return db("roles").where({ id }).first("id", "name", "created_at", "updated_at");
}

async function deleteRole(id, actor) {
  await assertPermission(actor, "rbac.manage");

  const role = await db("roles").where({ id }).first("id", "name");
  if (!role) {
    throw new NotFoundError("Role not found");
  }

  if (role.name === "admin") {
    throw new ValidationError("Admin role cannot be deleted");
  }

  const inUse = await db("users").where({ role_id: id }).first("id");
  if (inUse) {
    throw new ValidationError("Role is assigned to users and cannot be deleted");
  }

  await db("role_permissions").where({ role_id: id }).del();
  await db("roles").where({ id }).del();
  return { deleted: true };
}

async function listPermissions(actor) {
  await assertPermission(actor, "rbac.manage");
  return db("permissions").select("id", "key", "description", "created_at", "updated_at").orderBy("key", "asc");
}

async function getRolePermissions(roleId, actor) {
  await assertPermission(actor, "rbac.manage");

  const role = await db("roles").where({ id: roleId }).first("id", "name");
  if (!role) {
    throw new NotFoundError("Role not found");
  }

  return db("role_permissions as rp")
    .join("permissions as p", "p.id", "rp.permission_id")
    .where("rp.role_id", roleId)
    .select("p.id", "p.key", "p.description")
    .orderBy("p.key", "asc");
}

async function setRolePermissions(roleId, permissionKeys, actor) {
  await assertPermission(actor, "rbac.manage");

  const role = await db("roles").where({ id: roleId }).first("id", "name");
  if (!role) {
    throw new NotFoundError("Role not found");
  }

  if (role.name === "admin") {
    throw new ValidationError("Admin role permissions cannot be modified via API");
  }

  const keys = [...new Set((permissionKeys || []).filter(Boolean))];
  const permissions = keys.length
    ? await db("permissions").whereIn("key", keys).select("id", "key")
    : [];

  if (keys.length !== permissions.length) {
    const found = new Set(permissions.map((p) => p.key));
    const missing = keys.filter((k) => !found.has(k));
    throw new ValidationError(`Unknown permission key(s): ${missing.join(", ")}`);
  }

  await db.transaction(async (trx) => {
    await trx("role_permissions").where({ role_id: roleId }).del();
    if (permissions.length > 0) {
      await trx("role_permissions").insert(
        permissions.map((p) => ({ role_id: roleId, permission_id: p.id }))
      );
    }
  });

  return getRolePermissions(roleId, actor);
}

module.exports = {
  listRoles,
  createRole,
  getRoleById,
  updateRole,
  deleteRole,
  listPermissions,
  getRolePermissions,
  setRolePermissions
};
