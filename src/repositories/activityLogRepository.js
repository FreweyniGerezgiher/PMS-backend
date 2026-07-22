const db = require("../config/db");

async function create(payload) {
  const [id] = await db("activity_logs").insert(payload);
  return db("activity_logs").where({ id }).first();
}

async function list(filters = {}, { limit, offset }) {
  const query = db("activity_logs");
  if (filters.entity_type) {
    query.where("entity_type", filters.entity_type);
  }
  if (filters.entity_id) {
    query.where("entity_id", filters.entity_id);
  }
  if (filters.user_id) {
    query.where("user_id", filters.user_id);
  }

  return query.limit(limit).offset(offset).orderBy("id", "desc");
}

async function count(filters = {}) {
  const query = db("activity_logs");
  if (filters.entity_type) {
    query.where("entity_type", filters.entity_type);
  }
  if (filters.entity_id) {
    query.where("entity_id", filters.entity_id);
  }
  if (filters.user_id) {
    query.where("user_id", filters.user_id);
  }

  const row = await query.count("id as total").first();
  return Number(row?.total || 0);
}

module.exports = {
  create,
  list,
  count
};
