const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const env = require("../config/env");
const db = require("../config/db");
const userRepository = require("../repositories/userRepository");
const authTokenRepository = require("../repositories/authTokenRepository");
const { getUserPermissions } = require("./rbacService");
const { AuthError, NotFoundError, ValidationError } = require("../utils/errors");

function hashToken(rawToken) {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

function minutesFromNow(minutes) {
  return new Date(Date.now() + minutes * 60 * 1000);
}

function toDateFromJwtExp(exp) {
  return new Date(exp * 1000);
}

function signAccessToken(user) {
  const jti = crypto.randomUUID();
  const token = jwt.sign(
    {
      id: user.id,
      role_id: user.role_id,
      role: user.role || "user",
      type: "access",
      jti
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

  const decoded = jwt.decode(token);
  return {
    token,
    jti,
    expiresAt: toDateFromJwtExp(decoded.exp)
  };
}

function signRefreshToken(user) {
  const jti = crypto.randomUUID();
  const token = jwt.sign(
    {
      id: user.id,
      role_id: user.role_id,
      type: "refresh",
      jti
    },
    env.jwtRefreshSecret,
    { expiresIn: env.jwtRefreshExpiresIn }
  );

  const decoded = jwt.decode(token);
  return {
    token,
    jti,
    expiresAt: toDateFromJwtExp(decoded.exp)
  };
}

async function issueSessionTokens(user) {
  const access = signAccessToken(user);
  const refresh = signRefreshToken(user);

  await authTokenRepository.createRefreshToken({
    user_id: user.id,
    token_hash: hashToken(refresh.token),
    jti: refresh.jti,
    expires_at: refresh.expiresAt
  });

  return {
    accessToken: access.token,
    refreshToken: refresh.token,
    accessTokenExpiresAt: access.expiresAt,
    refreshTokenExpiresAt: refresh.expiresAt
  };
}

async function findDefaultRoleId() {
  const role = await db("roles").where({ name: "user" }).first("id");
  if (!role) {
    throw new ValidationError("Default role user is not configured");
  }
  return role.id;
}

async function getSafeUserPayload(userId) {
  const user = await userRepository.findById(userId);
  if (!user) {
    throw new NotFoundError("User not found");
  }

  const permissions = await getUserPermissions(user.id);
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role_id: user.role_id,
    role: user.role,
    status: user.status,
    email_verified: Boolean(user.email_verified_at),
    permissions
  };
}

async function register(payload) {
  const existing = await userRepository.findByEmail(payload.email);
  if (existing) {
    throw new ValidationError("Email already in use");
  }

  const password_hash = await bcrypt.hash(payload.password, 10);
  const roleId = await findDefaultRoleId();

  const user = await userRepository.create({
    name: payload.name,
    email: payload.email,
    password_hash,
    role_id: roleId,
    status: "active",
    password_changed_at: new Date()
  });

  const rawVerificationToken = crypto.randomBytes(32).toString("hex");
  await authTokenRepository.createEmailVerificationToken({
    user_id: user.id,
    token_hash: hashToken(rawVerificationToken),
    expires_at: minutesFromNow(env.verifyTokenExpiryMinutes)
  });

  const tokens = await issueSessionTokens(user);

  return {
    ...tokens,
    user: await getSafeUserPayload(user.id),
    tokenType: "Bearer",
    verificationToken: rawVerificationToken
  };
}

async function login(email, password) {
  const user = await userRepository.findByEmail(email);
  if (!user) {
    throw new AuthError("Invalid credentials");
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    throw new AuthError("Invalid credentials");
  }

  if (user.status !== "active") {
    throw new AuthError("User account is inactive");
  }

  const permissions = await getUserPermissions(user.id);
  const tokens = await issueSessionTokens(user);

  return {
    ...tokens,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role_id: user.role_id,
      role: user.role,
      email_verified: Boolean(user.email_verified_at),
      permissions
    },
    tokenType: "Bearer"
  };
}

async function refreshSession(refreshToken) {
  let decoded;
  try {
    decoded = jwt.verify(refreshToken, env.jwtRefreshSecret);
  } catch (_err) {
    throw new AuthError("Invalid or expired refresh token");
  }

  if (decoded.type !== "refresh") {
    throw new AuthError("Invalid token type");
  }

  const tokenHash = hashToken(refreshToken);
  const stored = await authTokenRepository.findRefreshTokenByHash(tokenHash);
  if (!stored || stored.revoked_at || new Date(stored.expires_at) <= new Date()) {
    throw new AuthError("Refresh token is revoked or expired");
  }

  await authTokenRepository.revokeRefreshTokenById(stored.id, "rotated");

  const user = await userRepository.findById(stored.user_id);
  if (!user || user.status !== "active") {
    throw new AuthError("User is invalid or inactive");
  }

  const permissions = await getUserPermissions(user.id);
  const tokens = await issueSessionTokens(user);

  return {
    ...tokens,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role_id: user.role_id,
      role: user.role,
      email_verified: Boolean(user.email_verified_at),
      permissions
    },
    tokenType: "Bearer"
  };
}

async function logout(actor, refreshToken, accessToken) {
  if (refreshToken) {
    const tokenHash = hashToken(refreshToken);
    const stored = await authTokenRepository.findRefreshTokenByHash(tokenHash);
    if (stored && !stored.revoked_at) {
      await authTokenRepository.revokeRefreshTokenById(stored.id, "logout");
    }
  }

  if (accessToken) {
    try {
      const decoded = jwt.verify(accessToken, env.jwtSecret);
      if (decoded.jti) {
        await authTokenRepository.blacklistAccessToken({
          user_id: actor.id,
          jti: decoded.jti,
          expires_at: toDateFromJwtExp(decoded.exp)
        });
      }
    } catch (_err) {
      // Ignore invalid access token during logout and still revoke refresh token.
    }
  }

  return { loggedOut: true };
}

async function logoutAll(actor, accessToken) {
  await authTokenRepository.revokeAllUserRefreshTokens(actor.id, "logout_all");

  if (accessToken) {
    try {
      const decoded = jwt.verify(accessToken, env.jwtSecret);
      if (decoded.jti) {
        await authTokenRepository.blacklistAccessToken({
          user_id: actor.id,
          jti: decoded.jti,
          expires_at: toDateFromJwtExp(decoded.exp)
        });
      }
    } catch (_err) {
      // Ignore invalid access token during logout-all.
    }
  }

  return { loggedOutAll: true };
}

async function forgotPassword(email) {
  const user = await userRepository.findByEmail(email);
  if (!user) {
    return { sent: true };
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  await authTokenRepository.createPasswordResetToken({
    user_id: user.id,
    token_hash: hashToken(rawToken),
    expires_at: minutesFromNow(env.resetTokenExpiryMinutes)
  });

  return {
    sent: true,
    resetToken: rawToken
  };
}

async function resetPassword(token, newPassword) {
  const stored = await authTokenRepository.findPasswordResetTokenByHash(hashToken(token));
  if (!stored || stored.used_at || new Date(stored.expires_at) <= new Date()) {
    throw new AuthError("Reset token is invalid or expired");
  }

  const user = await userRepository.findByIdWithPassword(stored.user_id);
  if (!user || user.status !== "active") {
    throw new AuthError("User is invalid or inactive");
  }

  const password_hash = await bcrypt.hash(newPassword, 10);
  await userRepository.updateById(user.id, {
    password_hash,
    password_changed_at: new Date()
  });

  await authTokenRepository.markPasswordResetTokenUsed(stored.id);
  await authTokenRepository.revokeAllUserRefreshTokens(user.id, "password_reset");

  return { reset: true };
}

async function verifyEmail(token) {
  const stored = await authTokenRepository.findEmailVerificationTokenByHash(hashToken(token));
  if (!stored || stored.used_at || new Date(stored.expires_at) <= new Date()) {
    throw new AuthError("Verification token is invalid or expired");
  }

  await userRepository.updateById(stored.user_id, { email_verified_at: new Date() });
  await authTokenRepository.markEmailVerificationTokenUsed(stored.id);
  return { verified: true };
}

module.exports = {
  register,
  login,
  refreshSession,
  logout,
  logoutAll,
  forgotPassword,
  resetPassword,
  verifyEmail
};
