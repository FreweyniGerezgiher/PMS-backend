const authService = require("../services/authService");
const { ok } = require("../utils/response");

function getAccessTokenFromRequest(req) {
  if (req.auth && req.auth.token) {
    return req.auth.token;
  }

  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return null;
  }
  return header.replace("Bearer ", "").trim();
}

async function register(req, res, next) {
  try {
    const result = await authService.register(req.body);
    return ok(res, result, "Registration successful", 201);
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const result = await authService.login(req.body.email, req.body.password);
    return ok(res, result, "Login successful");
  } catch (err) {
    return next(err);
  }
}

async function refresh(req, res, next) {
  try {
    const result = await authService.refreshSession(req.body.refresh_token);
    return ok(res, result, "Session refreshed");
  } catch (err) {
    return next(err);
  }
}

async function logout(req, res, next) {
  try {
    const accessToken = getAccessTokenFromRequest(req);
    const result = await authService.logout(req.user, req.body.refresh_token, accessToken);
    return ok(res, result, "Logged out");
  } catch (err) {
    return next(err);
  }
}

async function forgotPassword(req, res, next) {
  try {
    const result = await authService.forgotPassword(req.body.email);
    return ok(res, result, "If the account exists, a reset token has been issued");
  } catch (err) {
    return next(err);
  }
}

async function resetPassword(req, res, next) {
  try {
    const result = await authService.resetPassword(req.body.token, req.body.new_password);
    return ok(res, result, "Password reset successful");
  } catch (err) {
    return next(err);
  }
}

async function verifyEmail(req, res, next) {
  try {
    const result = await authService.verifyEmail(req.body.token);
    return ok(res, result, "Email verified");
  } catch (err) {
    return next(err);
  }
}

async function logoutAll(req, res, next) {
  try {
    const accessToken = getAccessTokenFromRequest(req);
    const result = await authService.logoutAll(req.user, accessToken);
    return ok(res, result, "Logged out from all sessions");
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  register,
  login,
  refresh,
  logout,
  logoutAll,
  forgotPassword,
  resetPassword,
  verifyEmail
};
