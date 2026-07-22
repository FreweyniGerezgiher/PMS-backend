const bcrypt = require("bcrypt");

exports.seed = async function seed(knex) {
  await knex("role_permissions").del();
  await knex("permissions").del();
  await knex("users").del();
  await knex("roles").del();

  const [adminRoleId] = await knex("roles").insert({ name: "admin" });
  const [managerRoleId] = await knex("roles").insert({ name: "manager" });
  const [userRoleId] = await knex("roles").insert({ name: "user" });

  const permissionKeys = [
    // Profile (self)
    "profile.view",
    "profile.edit",
    "profile.avatar.upload",

    "user.view",
    "user.create",
    "user.edit",
    "user.delete",
    "user.assign_role",

    "project.view",
    "project.create",
    "project.edit",
    "project.delete",

    "task.view",
    "task.create",
    "task.edit",
    "task.delete",
    "task.assign",

    "tor.view",
    "tor.create",
    "tor.review",

    "report.view",

    "comment.view",
    "comment.create",
    "comment.edit",
    "comment.delete",

    "attachment.upload",
    "attachment.view",
    "attachment.delete",

    "notification.view",
    "notification.create",

    "label.view",
    "label.manage",

    "milestone.view",
    "milestone.manage",

    "rbac.manage"
  ];

  const permissionRows = permissionKeys.map((key) => ({ key, description: key }));
  await knex("permissions").insert(permissionRows);

  const allPermissions = await knex("permissions").select("id");
  const adminMappings = allPermissions.map((p) => ({ role_id: adminRoleId, permission_id: p.id }));
  await knex("role_permissions").insert(adminMappings);

  const managerPermissionRows = await knex("permissions").whereIn("key", [
    "profile.view",
    "profile.edit",
    "profile.avatar.upload",

    "user.view",

    "project.view",
    "project.create",
    "project.edit",
    "project.delete",

    "task.view",
    "task.create",
    "task.edit",
    "task.delete",
    "task.assign",

    "tor.view",
    "tor.create",
    "tor.review",

    "comment.view",
    "comment.create",
    "comment.edit",
    "comment.delete",

    "attachment.upload",
    "attachment.view",
    "attachment.delete",

    "notification.view",
    "notification.create",

    "label.view",
    "label.manage",

    "milestone.view",
    "milestone.manage",

    "report.view"
  ]);

  const managerMappings = managerPermissionRows.map((p) => ({ role_id: managerRoleId, permission_id: p.id }));
  await knex("role_permissions").insert(managerMappings);

  const userPermissionRows = await knex("permissions").whereIn("key", [
    // Basic authenticated user (system role)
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
  ]);

  const userMappings = userPermissionRows.map((p) => ({ role_id: userRoleId, permission_id: p.id }));
  await knex("role_permissions").insert(userMappings);

  const password_hash = await bcrypt.hash("Admin@123", 10);
  await knex("users").insert({
    name: "System Admin",
    email: "admin@pms.local",
    password_hash,
    role_id: adminRoleId,
    status: "active"
  });
};
