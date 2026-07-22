jest.mock("../services/activityLogService", () => ({
  logAction: jest.fn().mockResolvedValue({ id: 1 })
}));

const { logAction } = require("../services/activityLogService");
const activityLoggerMiddleware = require("../middlewares/activityLoggerMiddleware");

describe("activityLoggerMiddleware", () => {
  it("logs using explicit activity context when params do not include entity id", async () => {
    const listeners = {};
    const req = {
      method: "POST",
      originalUrl: "/api/v1/projects",
      url: "/api/v1/projects",
      params: {},
      body: { name: "A" },
      user: { id: 5 },
      ip: "127.0.0.1"
    };

    const res = {
      statusCode: 201,
      locals: {
        activity: {
          entity_type: "project",
          entity_id: 99,
          action: "created",
          changes: { name: "A" }
        }
      },
      on: (event, cb) => {
        listeners[event] = cb;
      }
    };

    const next = jest.fn();
    activityLoggerMiddleware(req, res, next);

    await listeners.finish();

    expect(next).toHaveBeenCalled();
    expect(logAction).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: 5,
        entity_type: "project",
        entity_id: 99,
        action: "created"
      })
    );
  });
});
