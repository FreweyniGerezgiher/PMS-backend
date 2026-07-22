jest.mock("../repositories/reportRepository", () => ({
  projectProgress: jest.fn(),
  taskCompletionByUser: jest.fn(),
  torStatusOverview: jest.fn(),
  milestoneSummary: jest.fn()
}));

jest.mock("../services/rbacService", () => ({
  assertPermission: jest.fn().mockResolvedValue(true)
}));

const reportRepository = require("../repositories/reportRepository");
const reportService = require("../services/reportService");

describe("reportService", () => {
  it("returns project progress report", async () => {
    reportRepository.projectProgress.mockResolvedValue([{ project_id: 1 }]);

    const result = await reportService.getProjectProgress({ id: 1, role: "admin" });

    expect(result).toHaveLength(1);
  });

  it("exports report as csv", async () => {
    reportRepository.projectProgress.mockResolvedValue([{ project_id: 1 }]);
    const result = await reportService.exportReport("project_progress", "csv", { id: 1, role: "admin" });
    expect(result.mimeType).toBe("text/csv");
    expect(result.fileName).toBe("project_progress.csv");
  });
});
