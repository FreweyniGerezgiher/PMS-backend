jest.mock("../config/db", () => {
  const builder = {
    leftJoin: jest.fn().mockReturnThis(),
    groupBy: jest.fn().mockReturnThis(),
    select: jest.fn()
  };

  const db = jest.fn(() => builder);
  db.raw = jest.fn((sql) => sql);

  return db;
});

const db = require("../config/db");
const reportRepository = require("../repositories/reportRepository");

describe("reportRepository.projectProgress", () => {
  it("returns zero open tasks and zero completion when a project has no tasks", async () => {
    const builder = db();
    builder.select.mockResolvedValue([
      {
        id: 1,
        name: "Project A",
        total_tasks: 0,
        done_tasks: 0,
        open_tasks: 0,
        overdue_tasks: 0
      }
    ]);

    const result = await reportRepository.projectProgress();

    expect(result).toEqual([
      {
        project_id: 1,
        project_name: "Project A",
        done_tasks: 0,
        open_tasks: 0,
        overdue_tasks: 0,
        completion_percent: 0
      }
    ]);
  });
});
