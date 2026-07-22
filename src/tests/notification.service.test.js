jest.mock("../repositories/notificationRepository", () => ({
  create: jest.fn(),
  findById: jest.fn(),
  listByUser: jest.fn(),
  countByUser: jest.fn(),
  unreadCount: jest.fn(),
  markRead: jest.fn(),
  markAllRead: jest.fn()
}));

jest.mock("../services/rbacService", () => ({
  assertPermission: jest.fn().mockResolvedValue(true)
}));

const notificationRepository = require("../repositories/notificationRepository");
const notificationService = require("../services/notificationService");

describe("notificationService", () => {
  it("creates notification", async () => {
    notificationRepository.create.mockResolvedValue({ id: 1, title: "x" });

    const result = await notificationService.createNotification(
      { user_id: 1, type: "task_assigned", title: "Assigned", body: "body", data: {} },
      { id: 1, role: "admin" }
    );

    expect(result.id).toBe(1);
  });
});
