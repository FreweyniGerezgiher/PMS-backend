jest.mock("../repositories/milestoneRepository", () => ({
  create: jest.fn(),
  findById: jest.fn(),
  listByProject: jest.fn(),
  countByProject: jest.fn(),
  updateById: jest.fn(),
  deleteById: jest.fn(),
  markMissedPending: jest.fn()
}));

jest.mock("../repositories/projectRepository", () => ({
  findById: jest.fn()
}));

jest.mock("../services/rbacService", () => ({
  assertPermission: jest.fn().mockResolvedValue(true)
}));

jest.mock("../services/notificationService", () => ({
  notify: jest.fn().mockResolvedValue(true)
}));

const projectRepository = require("../repositories/projectRepository");
const milestoneRepository = require("../repositories/milestoneRepository");
const milestoneService = require("../services/milestoneService");

describe("milestoneService", () => {
  it("creates milestone", async () => {
    projectRepository.findById.mockResolvedValue({ id: 3 });
    milestoneRepository.create.mockResolvedValue({ id: 9, project_id: 3 });

    const result = await milestoneService.createMilestone(3, { name: "M1", due_date: new Date().toISOString() }, { id: 1, role: "admin" });

    expect(result.id).toBe(9);
  });
});
