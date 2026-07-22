const { logAction } = require("../services/activityLogService");

function inferEntityType(pathname) {
  if (pathname.includes("/users")) return "user";
  if (pathname.includes("/projects")) return "project";
  if (pathname.includes("/tasks")) return "task";
  if (pathname.includes("/comments")) return "comment";
  if (pathname.includes("/attachments")) return "attachment";
  if (pathname.includes("/tor")) return "tor";
  if (pathname.includes("/labels")) return "label";
  if (pathname.includes("/milestones")) return "milestone";
  if (pathname.includes("/notifications")) return "notification";
  return null;
}

function inferEntityId(req) {
  return Number(req.params.id || req.params.projectId || req.params.taskId || req.params.commentId || req.params.userId || 0) || null;
}

function mapAction(method) {
  if (method === "POST") return "created";
  if (method === "PATCH" || method === "PUT") return "updated";
  if (method === "DELETE") return "deleted";
  return null;
}

function activityLoggerMiddleware(req, res, next) {
  const action = mapAction(req.method);
  if (!action) {
    return next();
  }

  res.on("finish", async () => {
    if (res.statusCode < 200 || res.statusCode >= 300) {
      return;
    }

    if (!req.user?.id) {
      return;
    }

    const explicit = res.locals.activity || null;
    const entity_type = explicit?.entity_type || inferEntityType(req.originalUrl || req.url);
    const entity_id = explicit?.entity_id || inferEntityId(req);
    const resolvedAction = explicit?.action || action;
    const changes = explicit?.changes || { body: req.body || {} };

    if (!entity_type || !entity_id || !resolvedAction) {
      return;
    }

    await logAction({
      user_id: req.user.id,
      entity_type,
      entity_id,
      action: resolvedAction,
      changes,
      ip_address: req.ip
    });
  });

  return next();
}

module.exports = activityLoggerMiddleware;
