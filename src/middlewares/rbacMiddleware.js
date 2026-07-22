const { ForbiddenError } = require("../utils/errors");
const { hasPermission } = require("../services/rbacService");

function requirePermission(permissionKey) {
  return async (req, _res, next) => {
    try {
      if (!req.user) {
        throw new ForbiddenError("No user context available");
      }

      const allowed = await hasPermission(req.user, permissionKey);
      if (!allowed) {
        throw new ForbiddenError(`Missing permission: ${permissionKey}`);
      }

      return next();
    } catch (err) {
      return next(err);
    }
  };
}

function requireAnyPermission(permissionKeys = []) {
  return async (req, _res, next) => {
    try {
      if (!req.user) {
        throw new ForbiddenError("No user context available");
      }

      for (const key of permissionKeys) {
        const allowed = await hasPermission(req.user, key);
        if (allowed) {
          return next();
        }
      }

      throw new ForbiddenError(`Missing required permissions: ${permissionKeys.join(", ")}`);
    } catch (err) {
      return next(err);
    }
  };
}

module.exports = { requirePermission, requireAnyPermission };
