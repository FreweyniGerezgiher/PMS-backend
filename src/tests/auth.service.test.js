jest.mock("../repositories/userRepository", () => ({
  findByEmail: jest.fn(),
  findById: jest.fn(),
  findByIdWithPassword: jest.fn(),
  updateById: jest.fn(),
  create: jest.fn()
}));

jest.mock("../repositories/authTokenRepository", () => ({
  createRefreshToken: jest.fn(),
  findRefreshTokenByHash: jest.fn(),
  revokeRefreshTokenById: jest.fn(),
  revokeAllUserRefreshTokens: jest.fn(),
  blacklistAccessToken: jest.fn(),
  createPasswordResetToken: jest.fn(),
  findPasswordResetTokenByHash: jest.fn(),
  markPasswordResetTokenUsed: jest.fn(),
  createEmailVerificationToken: jest.fn(),
  findEmailVerificationTokenByHash: jest.fn(),
  markEmailVerificationTokenUsed: jest.fn()
}));

jest.mock("../config/db", () => {
  const fn = jest.fn();
  fn.fn = { now: jest.fn() };
  return fn;
});

jest.mock("../services/rbacService", () => ({
  getUserPermissions: jest.fn().mockResolvedValue(["user.view"])
}));

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const userRepository = require("../repositories/userRepository");
const authTokenRepository = require("../repositories/authTokenRepository");
const authService = require("../services/authService");

describe("authService.login", () => {
  afterEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
  });

  it("returns token and user when credentials are valid", async () => {
    userRepository.findByEmail.mockResolvedValue({
      id: 1,
      name: "Admin",
      email: "admin@pms.local",
      password_hash: "hashed",
      role_id: 1,
      role: "admin",
      status: "active"
    });

    jest.spyOn(bcrypt, "compare").mockResolvedValue(true);

    const result = await authService.login("admin@pms.local", "Admin@123");

    expect(result.user.email).toBe("admin@pms.local");
    expect(result.accessToken).toBeDefined();
    expect(result.refreshToken).toBeDefined();
    expect(authTokenRepository.createRefreshToken).toHaveBeenCalledTimes(1);
  });

  it("rotates refresh token on refresh", async () => {
    userRepository.findById.mockResolvedValue({
      id: 1,
      name: "Admin",
      email: "admin@pms.local",
      role_id: 1,
      role: "admin",
      status: "active",
      email_verified_at: null
    });

    authTokenRepository.findRefreshTokenByHash.mockResolvedValue({
      id: 10,
      user_id: 1,
      revoked_at: null,
      expires_at: new Date(Date.now() + 60 * 1000)
    });

    const seedRefresh = jwt.sign({ id: 1, type: "refresh", jti: "jti-1" }, "change_me_refresh", { expiresIn: "2m" });
    const result = await authService.refreshSession(seedRefresh);

    expect(result.accessToken).toBeDefined();
    expect(result.refreshToken).toBeDefined();
    expect(authTokenRepository.revokeRefreshTokenById).toHaveBeenCalledWith(10, "rotated");
  });

  it("revokes refresh and blacklists access token on logout", async () => {
    const refresh = jwt.sign({ id: 1, type: "refresh", jti: "r-jti" }, "change_me_refresh", { expiresIn: "2m" });
    const access = jwt.sign({ id: 1, type: "access", role_id: 1, jti: "a-jti" }, "change_me", { expiresIn: "2m" });

    authTokenRepository.findRefreshTokenByHash.mockResolvedValue({ id: 9, revoked_at: null });

    const result = await authService.logout({ id: 1 }, refresh, access);

    expect(result.loggedOut).toBe(true);
    expect(authTokenRepository.revokeRefreshTokenById).toHaveBeenCalledWith(9, "logout");
    expect(authTokenRepository.blacklistAccessToken).toHaveBeenCalledTimes(1);
  });

  it("creates reset token for known email", async () => {
    userRepository.findByEmail.mockResolvedValue({ id: 3 });
    const result = await authService.forgotPassword("user@pms.local");
    expect(result.sent).toBe(true);
    expect(result.resetToken).toBeDefined();
    expect(authTokenRepository.createPasswordResetToken).toHaveBeenCalledTimes(1);
  });

  it("resets password and revokes existing sessions", async () => {
    authTokenRepository.findPasswordResetTokenByHash.mockResolvedValue({
      id: 44,
      user_id: 6,
      used_at: null,
      expires_at: new Date(Date.now() + 10 * 60 * 1000)
    });
    userRepository.findByIdWithPassword.mockResolvedValue({
      id: 6,
      status: "active",
      password_hash: "hashed"
    });

    await authService.resetPassword("token-1", "NewPass123");

    expect(userRepository.updateById).toHaveBeenCalledTimes(1);
    expect(authTokenRepository.markPasswordResetTokenUsed).toHaveBeenCalledWith(44);
    expect(authTokenRepository.revokeAllUserRefreshTokens).toHaveBeenCalledWith(6, "password_reset");
  });

  it("marks email verification token as used", async () => {
    authTokenRepository.findEmailVerificationTokenByHash.mockResolvedValue({
      id: 77,
      user_id: 5,
      used_at: null,
      expires_at: new Date(Date.now() + 10 * 60 * 1000)
    });

    const result = await authService.verifyEmail("verify-token");
    expect(result.verified).toBe(true);
    expect(userRepository.updateById).toHaveBeenCalledWith(5, expect.objectContaining({ email_verified_at: expect.any(Date) }));
    expect(authTokenRepository.markEmailVerificationTokenUsed).toHaveBeenCalledWith(77);
  });
});
