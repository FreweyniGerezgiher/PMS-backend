const notificationRepository = require("../repositories/notificationRepository");
const { assertPermission } = require("./rbacService");
const { getPagination, buildMeta } = require("../utils/pagination");
const { NotFoundError, ForbiddenError } = require("../utils/errors");

async function notify(userId, type, title, body, data = {}) {
  return notificationRepository.create({
    user_id: userId,
    type,
    title,
    body,
    data: JSON.stringify(data),
    is_read: false
  });
}

async function notifyMany(userIds, type, title, body, data = {}) {
  const unique = [...new Set((userIds || []).filter(Boolean))];
  if (unique.length === 0) {
    return [];
  }

  return Promise.all(unique.map((id) => notify(id, type, title, body, data)));
}

async function createNotification(payload, actor) {
  await assertPermission(actor, "notification.create");
  return notify(payload.user_id, payload.type, payload.title, payload.body, payload.data || {});
}

async function listMyNotifications(query, actor) {
  const { page, limit, offset } = getPagination(query);
  const data = await notificationRepository.listByUser(actor.id, { limit, offset });
  const total = await notificationRepository.countByUser(actor.id);

  return {
    data,
    meta: buildMeta(page, limit, total)
  };
}

async function unreadCount(actor) {
  const total = await notificationRepository.unreadCount(actor.id);
  return { total };
}

async function markRead(id, actor) {
  const notification = await notificationRepository.findById(id);
  if (!notification) {
    throw new NotFoundError("Notification not found");
  }
  if (notification.user_id !== actor.id && actor.role !== "admin") {
    throw new ForbiddenError("Cannot mark this notification");
  }
  return notificationRepository.markRead(id);
}

async function markAllRead(actor) {
  const total = await notificationRepository.markAllRead(actor.id);
  return { updated: total };
}

module.exports = {
  notify,
  notifyMany,
  createNotification,
  listMyNotifications,
  unreadCount,
  markRead,
  markAllRead
};
