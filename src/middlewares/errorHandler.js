const { AppError } = require("../utils/errors");
const { fail } = require("../utils/response");
const logger = require("../utils/logger");

function notFoundHandler(_req, _res, next) {
  const err = new AppError("Route not found", 404);
  next(err);
}

function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || 500;
  logger.error(err.message, { stack: err.stack });
  return fail(res, err.message || "Internal server error", statusCode, process.env.NODE_ENV === "development" ? err.stack : null);
}

module.exports = { notFoundHandler, errorHandler };
