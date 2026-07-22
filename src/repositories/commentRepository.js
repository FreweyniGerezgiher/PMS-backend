const db = require("../config/db");

async function create(payload) {
  const [id] = await db("comments").insert(payload);
  return findById(id);
}

async function findById(id) {
  return db("comments").where({ id }).first();
}

async function listByTask(taskId, { limit, offset }) {
  return db("comments")
    .where({ task_id: taskId })
    .where({ is_deleted: false })
    .limit(limit)
    .offset(offset)
    .orderBy("id", "asc");
}

async function countByTask(taskId) {
  const row = await db("comments").where({ task_id: taskId, is_deleted: false }).count("id as total").first();
  return Number(row?.total || 0);
}

async function updateById(id, payload) {
  await db("comments").where({ id }).update({ ...payload, updated_at: db.fn.now() });
  return findById(id);
}

async function softDeleteById(id) {
  await db("comments").where({ id }).update({ is_deleted: true, updated_at: db.fn.now() });
  return findById(id);
}

module.exports = {
  create,
  findById,
  listByTask,
  countByTask,
  updateById,
  softDeleteById
};
