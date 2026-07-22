const db = require("../config/db");

async function findByEmail(email) {
  return db("users as u")
    .leftJoin("roles as r", "r.id", "u.role_id")
    .where("u.email", email)
    .first(
      "u.id",
      "u.name",
      "u.email",
      "u.password_hash",
      "u.role_id",
      "u.status",
      "u.email_verified_at",
      "u.password_changed_at",
      "r.name as role"
    );
}

async function findById(id) {
  return db("users as u")
    .leftJoin("roles as r", "r.id", "u.role_id")
    .where("u.id", id)
    .first(
      "u.id",
      "u.name",
      "u.email",
      "u.role_id",
      "u.status",
      "u.avatar_url",
      "u.email_verified_at",
      "u.password_changed_at",
      "u.created_at",
      "u.updated_at",
      "r.name as role"
    );
}

async function findByIdWithPassword(id) {
  return db("users as u")
    .leftJoin("roles as r", "r.id", "u.role_id")
    .where("u.id", id)
    .first(
      "u.id",
      "u.name",
      "u.email",
      "u.password_hash",
      "u.role_id",
      "u.status",
      "u.avatar_url",
      "u.email_verified_at",
      "u.password_changed_at",
      "u.created_at",
      "u.updated_at",
      "r.name as role"
    );
}

async function create(user) {
  const [id] = await db("users").insert(user);
  return findById(id);
}

async function list({ limit, offset }) {
  return db("users as u")
    .leftJoin("roles as r", "r.id", "u.role_id")
    .select("u.id", "u.name", "u.email", "u.status", "u.role_id", "u.created_at", "r.name as role")
    .limit(limit)
    .offset(offset)
    .orderBy("u.id", "desc");
}

async function countAll() {
  const row = await db("users").count("id as total").first();
  return Number(row?.total || 0);
}

async function updateById(id, payload) {
  await db("users").where({ id }).update({ ...payload, updated_at: db.fn.now() });
  return findById(id);
}

async function setRole(id, roleId) {
  await db("users").where({ id }).update({ role_id: roleId, updated_at: db.fn.now() });
  return findById(id);
}

async function deactivate(id) {
  await db("users").where({ id }).update({ status: "inactive", updated_at: db.fn.now() });
  return findById(id);
}

async function listUserProjects(userId) {
  return db("project_members as pm")
    .join("projects as p", "p.id", "pm.project_id")
    .where("pm.user_id", userId)
    .select("p.id", "p.name", "p.status", "pm.member_role", "p.created_at")
    .orderBy("p.id", "desc");
}

async function listUserTasks(userId) {
  return db("task_assignments as ta")
    .join("tasks as t", "t.id", "ta.task_id")
    .where("ta.user_id", userId)
    .select("t.id", "t.project_id", "t.title", "t.status", "t.priority", "t.due_date", "t.created_at")
    .orderBy("t.id", "desc");
}

async function listByIds(ids = []) {
  const unique = [...new Set((ids || []).map(Number).filter(Boolean))];
  if (unique.length === 0) {
    return [];
  }

  return db("users").whereIn("id", unique).select("id", "name", "email");
}

module.exports = {
  findByEmail,
  findById,
  findByIdWithPassword,
  create,
  list,
  countAll,
  updateById,
  setRole,
  deactivate,
  listUserProjects,
  listUserTasks,
  listByIds
};
