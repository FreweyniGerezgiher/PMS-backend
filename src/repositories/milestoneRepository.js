const db = require("../config/db");

async function create(payload) {
  const [id] = await db("milestones").insert(payload);
  return findById(id);
}

async function findById(id) {
  return db("milestones").where({ id }).first();
}

async function listByProject(projectId, { limit, offset }) {
  return db("milestones").where({ project_id: projectId }).limit(limit).offset(offset).orderBy("due_date", "asc");
}

async function countByProject(projectId) {
  const row = await db("milestones").where({ project_id: projectId }).count("id as total").first();
  return Number(row?.total || 0);
}

async function updateById(id, payload) {
  await db("milestones").where({ id }).update({ ...payload, updated_at: db.fn.now() });
  return findById(id);
}

async function deleteById(id) {
  return db("milestones").where({ id }).del();
}

async function markMissedPending() {
  return db("milestones")
    .where("status", "pending")
    .where("due_date", "<", db.fn.now())
    .update({ status: "missed", updated_at: db.fn.now() });
}

async function listPendingDueSoon(hours = 24) {
  return db("milestones")
    .where("status", "pending")
    .whereNull("due_notified_at")
    .where("due_date", ">=", db.fn.now())
    .where("due_date", "<=", db.raw("DATE_ADD(NOW(), INTERVAL ? HOUR)", [hours]))
    .select("id", "project_id", "name", "due_date");
}

async function markDueNotified(ids = []) {
  const unique = [...new Set((ids || []).map(Number).filter(Boolean))];
  if (unique.length === 0) {
    return 0;
  }

  return db("milestones")
    .whereIn("id", unique)
    .whereNull("due_notified_at")
    .update({ due_notified_at: db.fn.now(), updated_at: db.fn.now() });
}

module.exports = {
  create,
  findById,
  listByProject,
  countByProject,
  updateById,
  deleteById,
  markMissedPending,
  listPendingDueSoon,
  markDueNotified
};
