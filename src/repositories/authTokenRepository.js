const db = require("../config/db");

async function createRefreshToken(payload) {
  const [id] = await db("refresh_tokens").insert(payload);
  return db("refresh_tokens").where({ id }).first();
}

async function findRefreshTokenByHash(tokenHash) {
  return db("refresh_tokens").where({ token_hash: tokenHash }).first();
}

async function revokeRefreshTokenById(id, reason = "manual") {
  await db("refresh_tokens")
    .where({ id })
    .whereNull("revoked_at")
    .update({ revoked_at: db.fn.now(), revoked_reason: reason, updated_at: db.fn.now() });
}

async function revokeAllUserRefreshTokens(userId, reason = "logout_all") {
  return db("refresh_tokens")
    .where({ user_id: userId })
    .whereNull("revoked_at")
    .update({ revoked_at: db.fn.now(), revoked_reason: reason, updated_at: db.fn.now() });
}

async function blacklistAccessToken(payload) {
  const existing = await db("access_token_blacklist").where({ jti: payload.jti }).first();
  if (existing) {
    return existing;
  }

  const [id] = await db("access_token_blacklist").insert(payload);
  return db("access_token_blacklist").where({ id }).first();
}

async function isAccessTokenBlacklisted(jti) {
  const row = await db("access_token_blacklist")
    .where({ jti })
    .where("expires_at", ">", db.fn.now())
    .first("id");

  return Boolean(row);
}

async function createPasswordResetToken(payload) {
  const [id] = await db("password_reset_tokens").insert(payload);
  return db("password_reset_tokens").where({ id }).first();
}

async function findPasswordResetTokenByHash(tokenHash) {
  return db("password_reset_tokens").where({ token_hash: tokenHash }).first();
}

async function markPasswordResetTokenUsed(id) {
  await db("password_reset_tokens")
    .where({ id })
    .whereNull("used_at")
    .update({ used_at: db.fn.now(), updated_at: db.fn.now() });
}

async function createEmailVerificationToken(payload) {
  const [id] = await db("email_verification_tokens").insert(payload);
  return db("email_verification_tokens").where({ id }).first();
}

async function findEmailVerificationTokenByHash(tokenHash) {
  return db("email_verification_tokens").where({ token_hash: tokenHash }).first();
}

async function markEmailVerificationTokenUsed(id) {
  await db("email_verification_tokens")
    .where({ id })
    .whereNull("used_at")
    .update({ used_at: db.fn.now(), updated_at: db.fn.now() });
}

module.exports = {
  createRefreshToken,
  findRefreshTokenByHash,
  revokeRefreshTokenById,
  revokeAllUserRefreshTokens,
  blacklistAccessToken,
  isAccessTokenBlacklisted,
  createPasswordResetToken,
  findPasswordResetTokenByHash,
  markPasswordResetTokenUsed,
  createEmailVerificationToken,
  findEmailVerificationTokenByHash,
  markEmailVerificationTokenUsed
};
