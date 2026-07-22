const { ok } = require("../utils/response");

function health(_req, res) {
  return ok(res, { status: "ok" }, "Service healthy");
}

module.exports = { health };
