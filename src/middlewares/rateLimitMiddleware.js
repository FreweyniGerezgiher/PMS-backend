const rateLimit = require("express-rate-limit");
const env = require("../config/env");

const apiRateLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests",
    data: null,
    error: null,
    statusCode: 429,
    timestamp: new Date().toISOString()
  }
});

const authRateLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.authRateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts",
    data: null,
    error: null,
    statusCode: 429,
    timestamp: new Date().toISOString()
  }
});

const uploadRateLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.uploadRateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many upload requests",
    data: null,
    error: null,
    statusCode: 429,
    timestamp: new Date().toISOString()
  }
});

module.exports = {
  apiRateLimiter,
  authRateLimiter,
  uploadRateLimiter
};
