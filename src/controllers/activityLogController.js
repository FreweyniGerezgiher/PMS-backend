const activityLogService = require("../services/activityLogService");
const { ok } = require("../utils/response");

async function listActivityLogs(req, res, next) {
  try {
    const filters = {
      entity_type: req.query.entity_type,
      entity_id: req.query.entity_id ? Number(req.query.entity_id) : undefined,
      user_id: req.query.user_id ? Number(req.query.user_id) : undefined
    };
    const result = await activityLogService.listLogs(filters, req.query, req.user);
    return ok(res, result, "Activity logs fetched");
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listActivityLogs
};
