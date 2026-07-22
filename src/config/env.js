const dotenv = require("dotenv");

dotenv.config();

const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 5000),
  jwtSecret: process.env.JWT_SECRET || "change_me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d",
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || "change_me_refresh",
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  verifyTokenExpiryMinutes: Number(process.env.AUTH_VERIFY_TOKEN_EXPIRES_MINUTES || 60),
  resetTokenExpiryMinutes: Number(process.env.AUTH_RESET_TOKEN_EXPIRES_MINUTES || 30),
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),
  rateLimitMax: Number(process.env.RATE_LIMIT_MAX || 200),
  authRateLimitMax: Number(process.env.AUTH_RATE_LIMIT_MAX || 20),
  uploadRateLimitMax: Number(process.env.UPLOAD_RATE_LIMIT_MAX || 30),
  devBypass: (process.env.DEV_BYPASS || "false") === "true",
  bypassUserId: Number(process.env.BYPASS_USER_ID || 1),
  uploadDir: process.env.UPLOAD_DIR || "src/storage/local",
  swaggerEnabled: false
};

// Swagger is useful in dev/staging, but should be opt-in for prod and tests.
const defaultSwaggerEnabled = env.nodeEnv !== "production" && env.nodeEnv !== "test";
env.swaggerEnabled = Object.prototype.hasOwnProperty.call(process.env, "SWAGGER_ENABLED")
  ? process.env.SWAGGER_ENABLED === "true"
  : defaultSwaggerEnabled;

if (env.nodeEnv === "production" && env.devBypass) {
  throw new Error("Unsafe configuration: DEV_BYPASS cannot be enabled in production.");
}

module.exports = env;
