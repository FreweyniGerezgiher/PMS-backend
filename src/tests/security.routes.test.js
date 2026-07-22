const request = require("supertest");
const express = require("express");

describe("security middleware", () => {
  beforeEach(() => {
    jest.resetModules();
    process.env.RATE_LIMIT_WINDOW_MS = "60000";
    process.env.RATE_LIMIT_MAX = "100";
    process.env.AUTH_RATE_LIMIT_MAX = "2";
  });

  afterEach(() => {
    delete process.env.RATE_LIMIT_WINDOW_MS;
    delete process.env.RATE_LIMIT_MAX;
    delete process.env.AUTH_RATE_LIMIT_MAX;
  });

  it("blocks repeated auth attempts with 429", async () => {
    const { authRateLimiter } = require("../middlewares/rateLimitMiddleware");
    const app = express();
    app.use(express.json());
    app.post("/auth/login", authRateLimiter, (_req, res) => res.status(200).json({ success: true }));

    const body = { email: "abuse@pms.local", password: "password123" };

    const first = await request(app).post("/auth/login").send(body);
    const second = await request(app).post("/auth/login").send(body);
    const third = await request(app).post("/auth/login").send(body);

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(third.status).toBe(429);
  });
});
