const env = require("../config/env");

function devBypass(req, _res, next) {
  /*
    REMOVE BEFORE PRODUCTION

    This middleware is intended ONLY for local/dev convenience.
    It injects a user context when DEV_BYPASS=true.
    The config layer already prevents enabling this in production.
  */
  if (env.nodeEnv !== "production" && env.devBypass) {
    req.user = {
      id: env.bypassUserId,
      role: "admin"
    };
  }
  return next();
}

module.exports = devBypass;
