const db = require("../config/db");

async function create(payload) {
  const [id] = await db("tasks").insert(payload);
  return findById(id);
}

async function findById(id) {
  return db("tasks").where({ id }).first();
}

function applyProjectTaskFilters(query, filters = {}) {
  if (filters.status) {
    query.andWhere("t.status", filters.status);
  }
  if (filters.priority) {
    query.andWhere("t.priority", filters.priority);
  }
  if (filters.assignee_id) {
    query.join("task_assignments as ta", "ta.task_id", "t.id").andWhere("ta.user_id", filters.assignee_id);
  }
  if (filters.label_id) {
    query.join("task_labels as tl", "tl.task_id", "t.id").andWhere("tl.label_id", filters.label_id);
  }
  if (filters.due_from) {
    query.andWhere("t.due_date", ">=", filters.due_from);
  }
  if (filters.due_to) {
    query.andWhere("t.due_date", "<=", filters.due_to);
  }
  if (filters.q) {
    const q = String(filters.q).trim();
    if (q.length > 0) {
      query.andWhere((b) => {
        b.where("t.title", "like", `%${q}%`).orWhere("t.description", "like", `%${q}%`);
      });
    }
  }
}

async function listByProject(projectId, filters = {}, { limit, offset, orderBy } = {}) {
  const sortColumn = orderBy?.column || "t.position";
  const sortDirection = orderBy?.direction || "asc";

  const query = db("tasks as t")
    .where("t.project_id", projectId)
    .distinct("t.*");

  applyProjectTaskFilters(query, filters);

  return query.limit(limit).offset(offset).orderBy(sortColumn, sortDirection);
}

async function countByProject(projectId, filters = {}) {
  const query = db("tasks as t").where("t.project_id", projectId);
  applyProjectTaskFilters(query, filters);
  const row = await query.countDistinct("t.id as total").first();
  return Number(row?.total || 0);
}

async function updateById(id, payload) {
  await db("tasks").where({ id }).update({ ...payload, updated_at: db.fn.now() });
  return findById(id);
}

async function deleteById(id) {
  return db("tasks").where({ id }).del();
}

async function createSubtask(payload) {
  const [id] = await db("subtasks").insert(payload);
  return db("subtasks").where({ id }).first();
}

async function findSubtaskById(id) {
  return db("subtasks as s")
    .join("tasks as t", "t.id", "s.task_id")
    .where("s.id", id)
    .first(
      "s.id",
      "s.task_id",
      "s.title",
      "s.is_done",
      "s.created_at",
      "s.updated_at",
      "t.project_id"
    );
}

async function updateSubtask(id, payload) {
  await db("subtasks").where({ id }).update({ ...payload, updated_at: db.fn.now() });
  return db("subtasks").where({ id }).first();
}

async function deleteSubtask(id) {
  return db("subtasks").where({ id }).del();
}

async function assignUser(taskId, userId) {
  const existing = await db("task_assignments").where({ task_id: taskId, user_id: userId }).first();
  if (existing) {
    return existing;
  }
  const [id] = await db("task_assignments").insert({ task_id: taskId, user_id: userId });
  return db("task_assignments").where({ id }).first();
}

async function unassignUser(taskId, userId) {
  return db("task_assignments").where({ task_id: taskId, user_id: userId }).del();
}

async function listAssigneeUserIds(taskId) {
  const rows = await db("task_assignments").where({ task_id: taskId }).select("user_id");
  return rows.map((r) => r.user_id);
}

async function isAssignee(taskId, userId) {
  const row = await db("task_assignments").where({ task_id: taskId, user_id: userId }).first("id");
  return Boolean(row);
}

module.exports = {
  create,
  findById,
  listByProject,
  countByProject,
  updateById,
  deleteById,
  createSubtask,
  findSubtaskById,
  updateSubtask,
  deleteSubtask,
  assignUser,
  unassignUser,
  listAssigneeUserIds,
  isAssignee
};
