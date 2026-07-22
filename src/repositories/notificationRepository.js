const db = require("../config/db");

async function create(payload) {
  const [id] = await db("notifications").insert(payload);
  return findById(id);
}

async function findById(id) {
  return db("notifications").where({ id }).first();
}

async function listByUser(userId, { limit, offset }) {
  return db("notifications")
    .where({ user_id: userId })
    .limit(limit)
    .offset(offset)
    .orderBy("id", "desc");
}

async function countByUser(userId) {
  const row = await db("notifications").where({ user_id: userId }).count("id as total").first();
  return Number(row?.total || 0);
}

async function unreadCount(userId) {
  const row = await db("notifications").where({ user_id: userId, is_read: false }).count("id as total").first();
  return Number(row?.total || 0);
}

async function markRead(id) {
  await db("notifications").where({ id }).update({ is_read: true, read_at: db.fn.now(), updated_at: db.fn.now() });
  return findById(id);
}

async function markAllRead(userId) {
  return db("notifications")
    .where({ user_id: userId, is_read: false })
    .update({ is_read: true, read_at: db.fn.now(), updated_at: db.fn.now() });
}

module.exports = {
  create,
  findById,
  listByUser,
  countByUser,
  unreadCount,
  markRead,
  markAllRead
};
