jest.mock("../repositories/torRepository", () => ({
  findByProjectId: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
  updateById: jest.fn(),
  createVersion: jest.fn(),
  listVersions: jest.fn(),
  addComment: jest.fn()
}));

jest.mock("../repositories/projectRepository", () => ({
  findById: jest.fn(),
  listMemberUserIds: jest.fn().mockResolvedValue([1, 2, 3])
}));

jest.mock("../services/rbacService", () => ({
  assertPermission: jest.fn().mockResolvedValue(true)
}));

jest.mock("../services/notificationService", () => ({
  notifyMany: jest.fn().mockResolvedValue(true)
}));

const torRepository = require("../repositories/torRepository");
const projectRepository = require("../repositories/projectRepository");
const torService = require("../services/torService");

describe("torService", () => {
  it("creates TOR with initial version snapshot", async () => {
    projectRepository.findById.mockResolvedValue({ id: 9 });
    torRepository.findByProjectId.mockResolvedValue(null);
    torRepository.create.mockResolvedValue({ id: 5, project_id: 9, title: "TOR", current_version: 1, status: "draft" });
    torRepository.createVersion.mockResolvedValue({ id: 1 });

    const result = await torService.createTor(9, { title: "TOR" }, { id: 1, role: "admin" });

    expect(result.id).toBe(5);
    expect(torRepository.createVersion).toHaveBeenCalled();
  });
});
