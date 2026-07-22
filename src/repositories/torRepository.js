const db = require("../config/db");

async function findByProjectId(projectId) {
  return db("tor").where({ project_id: projectId }).first();
}

async function findById(id) {
  return db("tor").where({ id }).first();
}

async function create(payload) {
  const [id] = await db("tor").insert(payload);
  return findById(id);
}

async function updateById(id, payload) {
  await db("tor").where({ id }).update({ ...payload, updated_at: db.fn.now() });
  return findById(id);
}

async function createVersion(payload) {
  const [id] = await db("tor_versions").insert(payload);
  return db("tor_versions").where({ id }).first();
}

async function findVersionByTorAndNo(torId, versionNo) {
  return db("tor_versions").where({ tor_id: torId, version_no: versionNo }).first();
}

async function updateVersionById(id, payload) {
  await db("tor_versions").where({ id }).update({ ...payload, updated_at: db.fn.now() });
  return db("tor_versions").where({ id }).first();
}

async function listVersions(torId) {
  return db("tor_versions").where({ tor_id: torId }).orderBy("version_no", "desc");
}

async function addComment(payload) {
  const [id] = await db("tor_comments").insert(payload);
  return db("tor_comments").where({ id }).first();
}

module.exports = {
  findByProjectId,
  findById,
  create,
  updateById,
  createVersion,
  findVersionByTorAndNo,
  updateVersionById,
  listVersions,
  addComment
};
