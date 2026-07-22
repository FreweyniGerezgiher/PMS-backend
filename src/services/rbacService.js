const db = require("../config/db");
const { ForbiddenError } = require("../utils/errors");

async function getUserPermissions(userId) {
  const rows = await db("users as u")
    .join("role_permissions as rp", "rp.role_id", "u.role_id")
    .join("permissions as p", "p.id", "rp.permission_id")
    .where("u.id", userId)
    .distinct("p.key");

  return rows.map((row) => row.key);
}

async function hasPermission(user, permissionKey) {
  if (!user) {
    return false;
  }

  if (user.role === "admin") {
    return true;
  }

  const row = await db("users as u")
    .join("role_permissions as rp", "rp.role_id", "u.role_id")
    .join("permissions as p", "p.id", "rp.permission_id")
    .where("u.id", user.id)
    .where("p.key", permissionKey)
    .first("p.id");

  return Boolean(row);
}

async function assertPermission(user, permissionKey) {
  const allowed = await hasPermission(user, permissionKey);
  if (!allowed) {
    throw new ForbiddenError(`Missing permission: ${permissionKey}`);
  }
}

module.exports = {
  getUserPermissions,
  hasPermission,
  assertPermission
};
