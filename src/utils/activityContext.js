function setActivityContext(res, payload) {
  if (!payload || !payload.entity_type || !payload.entity_id || !payload.action) {
    return;
  }

  const hasExplicitChanges = Object.prototype.hasOwnProperty.call(payload, "changes");
  const hasBeforeAfter = Object.prototype.hasOwnProperty.call(payload, "before") || Object.prototype.hasOwnProperty.call(payload, "after");

  const changes = hasExplicitChanges
    ? (payload.changes || {})
    : (hasBeforeAfter ? { before: payload.before ?? null, after: payload.after ?? null } : {});

  res.locals.activity = {
    entity_type: payload.entity_type,
    entity_id: Number(payload.entity_id),
    action: payload.action,
    changes
  };
}

module.exports = { setActivityContext };
