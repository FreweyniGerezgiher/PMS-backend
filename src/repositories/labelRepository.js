const db = require("../config/db");

async function create(payload) {
  const [id] = await db("labels").insert(payload);
  return findById(id);
}

async function findById(id) {
  return db("labels").where({ id }).first();
}

async function listByProject(projectId, { limit, offset }) {
  return db("labels").where({ project_id: projectId }).limit(limit).offset(offset).orderBy("id", "desc");
}

async function countByProject(projectId) {
  const row = await db("labels").where({ project_id: projectId }).count("id as total").first();
  return Number(row?.total || 0);
}

async function updateById(id, payload) {
  await db("labels").where({ id }).update({ ...payload, updated_at: db.fn.now() });
  return findById(id);
}

async function deleteById(id) {
  return db("labels").where({ id }).del();
}

async function attachToTask(taskId, labelId) {
  const existing = await db("task_labels").where({ task_id: taskId, label_id: labelId }).first();
  if (existing) {
    return existing;
  }
  await db("task_labels").insert({ task_id: taskId, label_id: labelId });
  return { task_id: taskId, label_id: labelId };
}

async function removeFromTask(taskId, labelId) {
  return db("task_labels").where({ task_id: taskId, label_id: labelId }).del();
}

async function listTaskLabelIds(taskId) {
  const rows = await db("task_labels").where({ task_id: taskId }).select("label_id");
  return rows.map((r) => r.label_id);
}

module.exports = {
  create,
  findById,
  listByProject,
  countByProject,
  updateById,
  deleteById,
  attachToTask,
  removeFromTask,
  listTaskLabelIds
};
