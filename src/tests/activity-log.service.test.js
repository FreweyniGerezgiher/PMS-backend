jest.mock("../repositories/activityLogRepository", () => ({
  create: jest.fn(),
  list: jest.fn(),
  count: jest.fn()
}));

jest.mock("../services/rbacService", () => ({
  assertPermission: jest.fn().mockResolvedValue(true)
}));

const activityLogRepository = require("../repositories/activityLogRepository");
const activityLogService = require("../services/activityLogService");

describe("activityLogService", () => {
  it("writes log entry", async () => {
    activityLogRepository.create.mockResolvedValue({ id: 2 });
    const result = await activityLogService.logAction({
      user_id: 1,
      entity_type: "task",
      entity_id: 11,
      action: "updated",
      changes: { status: "done" }
    });
    expect(result.id).toBe(2);
  });
});
