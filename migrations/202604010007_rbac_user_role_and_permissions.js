async function ensureRole(knex, name) {
  const existing = await knex("roles").where({ name }).first("id");
  if (existing) {
    return existing.id;
  }
  const [id] = await knex("roles").insert({ name });
  return id;
}

async function ensurePermission(knex, key) {
  const existing = await knex("permissions").where({ key }).first("id");
  if (existing) {
    return existing.id;
  }
  const [id] = await knex("permissions").insert({ key, description: key });
  return id;
}

async function insertRolePermissionIgnoreDuplicates(knex, roleId, permissionIds) {
  const unique = [...new Set((permissionIds || []).map(Number).filter(Boolean))];
  if (unique.length === 0) {
    return;
  }

  // MySQL: INSERT IGNORE skips duplicates (role_permissions PK = (role_id, permission_id)).
  const valuesSql = unique.map(() => "(?, ?)").join(", ");
  const bindings = [];
  for (const permissionId of unique) {
    bindings.push(roleId, permissionId);
  }

  await knex.raw(`INSERT IGNORE INTO role_permissions (role_id, permission_id) VALUES ${valuesSql}`, bindings);
}

exports.up = async function up(knex) {
  // Ensure roles exist (do NOT delete existing data).
  const adminRole = await knex("roles").where({ name: "admin" }).first("id");
  const managerRole = await knex("roles").where({ name: "manager" }).first("id");
  const userRoleId = await ensureRole(knex, "user");

  // Ensure new permission keys exist.
  const newPermissionKeys = [
    "profile.view",
    "profile.edit",
    "profile.avatar.upload",
    "notification.view",
    "notification.create",
    "task.assign"
  ];

  const permissionIdsByKey = new Map();
  for (const key of newPermissionKeys) {
    const id = await ensurePermission(knex, key);
    permissionIdsByKey.set(key, id);
  }

  // Admin gets all permissions (including newly added ones).
  if (adminRole?.id) {
    const all = await knex("permissions").select("id");
    await insertRolePermissionIgnoreDuplicates(knex, adminRole.id, all.map((p) => p.id));
  }

  // Manager gets operational + these new ones.
  if (managerRole?.id) {
    const managerKeysToEnsure = [
      "profile.view",
      "profile.edit",
      "profile.avatar.upload",
      "notification.view",
      "notification.create",
      "task.assign"
    ];

    const ids = managerKeysToEnsure.map((k) => permissionIdsByKey.get(k)).filter(Boolean);
    await insertRolePermissionIgnoreDuplicates(knex, managerRole.id, ids);
  }

  // User gets minimal, including project/task/comment/attachment/notification view paths.
  const userPermissionKeys = [
    "profile.view",
    "profile.edit",
    "profile.avatar.upload",
    "project.view",
    "task.view",
    "task.edit",
    "comment.view",
    "comment.create",
    "comment.edit",
    "comment.delete",
    "attachment.upload",
    "attachment.view",
    "notification.view",
    "label.view",
    "milestone.view",
    "tor.view"
  ];

  const userPermissionIds = [];
  for (const key of userPermissionKeys) {
    const id = await ensurePermission(knex, key);
    userPermissionIds.push(id);
  }
  await insertRolePermissionIgnoreDuplicates(knex, userRoleId, userPermissionIds);
};

exports.down = async function down(knex) {
  // Best-effort rollback: remove the newly introduced permission keys.
  // Keep the `user` role if it is in use.
  const keysToRemove = [
    "profile.view",
    "profile.edit",
    "profile.avatar.upload",
    "notification.view",
    "notification.create",
    "task.assign"
  ];

  const permissions = await knex("permissions").whereIn("key", keysToRemove).select("id");
  const permissionIds = permissions.map((p) => p.id);

  if (permissionIds.length > 0) {
    await knex("role_permissions").whereIn("permission_id", permissionIds).del();
    await knex("permissions").whereIn("id", permissionIds).del();
  }

  const userRole = await knex("roles").where({ name: "user" }).first("id");
  if (userRole?.id) {
    const inUse = await knex("users").where({ role_id: userRole.id }).first("id");
    if (!inUse) {
      await knex("roles").where({ id: userRole.id }).del();
    }
  }
};
