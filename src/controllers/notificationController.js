const notificationService = require("../services/notificationService");
const notificationRepository = require("../repositories/notificationRepository");
const { ok } = require("../utils/response");
const { setActivityContext } = require("../utils/activityContext");

async function createNotification(req, res, next) {
  try {
    const result = await notificationService.createNotification(req.body, req.user);
    setActivityContext(res, { entity_type: "notification", entity_id: result.id, action: "created", changes: { before: null, after: result } });
    return ok(res, result, "Notification created", 201);
  } catch (err) {
    return next(err);
  }
}

async function listMyNotifications(req, res, next) {
  try {
    const result = await notificationService.listMyNotifications(req.query, req.user);
    return ok(res, result, "Notifications fetched");
  } catch (err) {
    return next(err);
  }
}

async function unreadCount(req, res, next) {
  try {
    const result = await notificationService.unreadCount(req.user);
    return ok(res, result, "Unread count fetched");
  } catch (err) {
    return next(err);
  }
}

async function markRead(req, res, next) {
  try {
    const before = await notificationRepository.findById(Number(req.params.id));
    const result = await notificationService.markRead(Number(req.params.id), req.user);
    setActivityContext(res, { entity_type: "notification", entity_id: result.id, action: "updated", changes: { before, after: result } });
    return ok(res, result, "Notification marked read");
  } catch (err) {
    return next(err);
  }
}

async function markAllRead(req, res, next) {
  try {
    const result = await notificationService.markAllRead(req.user);
    return ok(res, result, "All notifications marked read");
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createNotification,
  listMyNotifications,
  unreadCount,
  markRead,
  markAllRead
};
