const jwt = require("jsonwebtoken");
const env = require("../config/env");
const userRepository = require("../repositories/userRepository");
const authTokenRepository = require("../repositories/authTokenRepository");
const { AuthError } = require("../utils/errors");

async function authMiddleware(req, _res, next) {
  if (req.user) {
    return next();
  }

  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return next(new AuthError("Missing bearer token"));
  }

  const token = header.replace("Bearer ", "").trim();

  try {
    const decoded = jwt.verify(token, env.jwtSecret);

    if (decoded.type && decoded.type !== "access") {
      throw new AuthError("Invalid token type");
    }

    const user = await userRepository.findById(decoded.id);
    if (!user || user.status !== "active") {
      throw new AuthError("User is invalid or inactive");
    }

    if (decoded.jti) {
      const revoked = await authTokenRepository.isAccessTokenBlacklisted(decoded.jti);
      if (revoked) {
        throw new AuthError("Access token has been revoked");
      }
    }

    req.user = {
      id: user.id,
      role_id: user.role_id,
      role: user.role,
      email: user.email
    };

    req.auth = { token, iat: decoded.iat, exp: decoded.exp };
    return next();
  } catch (err) {
    return next(err instanceof AuthError ? err : new AuthError("Invalid or expired token"));
  }
}

module.exports = authMiddleware;
