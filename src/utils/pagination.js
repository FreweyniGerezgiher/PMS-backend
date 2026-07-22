function getPagination(query = {}) {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 100);
  const offset = (page - 1) * limit;

  return { page, limit, offset };
}

function buildMeta(page, limit, total) {
  return { page, limit, total };
}

module.exports = { getPagination, buildMeta };
