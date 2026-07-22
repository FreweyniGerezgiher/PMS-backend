const db = require("../config/db");

async function create(payload) {
  const [id] = await db("projects").insert(payload);
  return findById(id);
}

async function findById(id) {
  return db("projects").where({ id }).first();
}

async function isOwner(projectId, userId) {
  const row = await db("projects").where({ id: projectId, owner_id: userId }).first("id");
  return Boolean(row);
}

async function getMembership(projectId, userId) {
  return db("project_members").where({ project_id: projectId, user_id: userId }).first();
}

async function list({ limit, offset }) {
  return db("projects").select("*").limit(limit).offset(offset).orderBy("id", "desc");
}

async function listAccessibleByUser(userId, { limit, offset } = {}) {
  return db("projects as p")
    .leftJoin("project_members as pm", "pm.project_id", "p.id")
    .where((b) => {
      b.where("p.owner_id", userId).orWhere("pm.user_id", userId);
    })
    .distinct("p.*")
    .limit(limit)
    .offset(offset)
    .orderBy("p.id", "desc");
}

async function countAccessibleByUser(userId) {
  const row = await db("projects as p")
    .leftJoin("project_members as pm", "pm.project_id", "p.id")
    .where((b) => {
      b.where("p.owner_id", userId).orWhere("pm.user_id", userId);
    })
    .countDistinct("p.id as total")
    .first();

  return Number(row?.total || 0);
}

async function listAccessibleProjectIds(userId) {
  const rows = await db("projects as p")
    .leftJoin("project_members as pm", "pm.project_id", "p.id")
    .where((b) => {
      b.where("p.owner_id", userId).orWhere("pm.user_id", userId);
    })
    .distinct("p.id")
    .orderBy("p.id", "asc");

  return rows.map((r) => r.id);
}

async function countAll() {
  const row = await db("projects").count("id as total").first();
  return Number(row?.total || 0);
}

async function updateById(id, payload) {
  await db("projects").where({ id }).update({ ...payload, updated_at: db.fn.now() });
  return findById(id);
}

async function archiveById(id) {
  await db("projects").where({ id }).update({ status: "archived", updated_at: db.fn.now() });
  return findById(id);
}

async function addMember(projectId, userId, memberRole) {
  const existing = await db("project_members").where({ project_id: projectId, user_id: userId }).first();
  if (existing) {
    await db("project_members")
      .where({ project_id: projectId, user_id: userId })
      .update({ member_role: memberRole, updated_at: db.fn.now() });
    return db("project_members").where({ project_id: projectId, user_id: userId }).first();
  }

  const [id] = await db("project_members").insert({ project_id: projectId, user_id: userId, member_role: memberRole });
  return db("project_members").where({ id }).first();
}

async function removeMember(projectId, userId) {
  return db("project_members").where({ project_id: projectId, user_id: userId }).del();
}

async function isMember(projectId, userId) {
  const row = await db("project_members").where({ project_id: projectId, user_id: userId }).first("id");
  return Boolean(row);
}

async function dashboard(projectId) {
  const [openTasks, doneTasks, overdueTasks, milestones] = await Promise.all([
    db("tasks").where({ project_id: projectId }).whereNot("status", "done").count("id as total").first(),
    db("tasks").where({ project_id: projectId, status: "done" }).count("id as total").first(),
    db("tasks").where({ project_id: projectId }).whereNot("status", "done").where("due_date", "<", db.fn.now()).count("id as total").first(),
    db("milestones").where({ project_id: projectId }).select("id", "name", "due_date", "status").orderBy("due_date", "asc")
  ]);

  const done = Number(doneTasks?.total || 0);
  const open = Number(openTasks?.total || 0);
  const total = done + open;

  return {
    progress_percent: total === 0 ? 0 : Math.round((done / total) * 100),
    open_tasks: open,
    overdue_tasks: Number(overdueTasks?.total || 0),
    upcoming_milestones: milestones
  };
}

async function listMemberUserIds(projectId) {
  const rows = await db("project_members").where({ project_id: projectId }).select("user_id");
  return rows.map((r) => r.user_id);
}

module.exports = {
  create,
  findById,
  isOwner,
  getMembership,
  list,
  listAccessibleByUser,
  countAll,
  countAccessibleByUser,
  listAccessibleProjectIds,
  updateById,
  archiveById,
  addMember,
  removeMember,
  isMember,
  dashboard,
  listMemberUserIds
};
