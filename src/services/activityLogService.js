const activityLogRepository = require("../repositories/activityLogRepository");
const { assertPermission } = require("./rbacService");
const { getPagination, buildMeta } = require("../utils/pagination");

async function logAction({ user_id, entity_type, entity_id, action, changes = {}, ip_address = null }) {
  if (!user_id || !entity_type || !entity_id || !action) {
    return null;
  }

  return activityLogRepository.create({
    user_id,
    entity_type,
    entity_id,
    action,
    changes: JSON.stringify(changes),
    ip_address
  });
}

async function listLogs(filters, query, actor) {
  await assertPermission(actor, "report.view");

  const { page, limit, offset } = getPagination(query);
  const data = await activityLogRepository.list(filters, { limit, offset });
  const total = await activityLogRepository.count(filters);

  return {
    data,
    meta: buildMeta(page, limit, total)
  };
}

module.exports = {
  logAction,
  listLogs
};
