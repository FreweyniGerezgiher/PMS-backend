jest.mock("../middlewares/authMiddleware", () => (req, _res, next) => {
  req.user = { id: 1, role: "admin", role_id: 1, email: "admin@pms.local" };
  next();
});

jest.mock("../middlewares/rbacMiddleware", () => ({
  requirePermission: () => (_req, _res, next) => next(),
  requireAnyPermission: () => (_req, _res, next) => next()
}));

jest.mock("../services/reportService", () => ({
  getProjectProgress: jest.fn().mockResolvedValue([{ project_id: 1 }]),
  getTaskCompletion: jest.fn().mockResolvedValue([{ user_id: 1 }]),
  getTorStatus: jest.fn().mockResolvedValue([{ status: "approved", total: 1 }]),
  getMilestoneReport: jest.fn().mockResolvedValue([{ status: "pending", total: 2 }]),
  exportReport: jest.fn().mockResolvedValue({
    mimeType: "text/csv",
    fileName: "project_progress.csv",
    data: Buffer.from("project_id\\n1\\n")
  })
}));

jest.mock("../services/notificationService", () => ({
  createNotification: jest.fn().mockResolvedValue({ id: 11 }),
  listMyNotifications: jest.fn().mockResolvedValue({ data: [], meta: { page: 1, limit: 10, total: 0 } }),
  unreadCount: jest.fn().mockResolvedValue({ total: 0 }),
  markRead: jest.fn().mockResolvedValue({ id: 11, is_read: true }),
  markAllRead: jest.fn().mockResolvedValue({ updated: 0 })
}));

const request = require("supertest");
const app = require("../app");

describe("Phase 3 routes", () => {
  it("returns project progress report", async () => {
    const res = await request(app).get("/api/v1/reports/project-progress");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it("exports report as csv", async () => {
    const res = await request(app).get("/api/v1/reports/project-progress/export?format=csv");
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toContain("text/csv");
  });

  it("returns notifications list", async () => {
    const res = await request(app).get("/api/v1/notifications");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
