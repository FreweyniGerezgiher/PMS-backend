const { setActivityContext } = require("../utils/activityContext");

describe("setActivityContext", () => {
  it("derives changes from before/after when changes is omitted", () => {
    const res = { locals: {} };

    setActivityContext(res, {
      entity_type: "task",
      entity_id: 1,
      action: "updated",
      before: { status: "open" },
      after: { status: "done" }
    });

    expect(res.locals.activity).toEqual({
      entity_type: "task",
      entity_id: 1,
      action: "updated",
      changes: { before: { status: "open" }, after: { status: "done" } }
    });
  });

  it("prefers explicit changes when provided", () => {
    const res = { locals: {} };

    setActivityContext(res, {
      entity_type: "task",
      entity_id: 1,
      action: "updated",
      before: { status: "open" },
      after: { status: "done" },
      changes: { patch: { status: "done" } }
    });

    expect(res.locals.activity.changes).toEqual({ patch: { status: "done" } });
  });
});
