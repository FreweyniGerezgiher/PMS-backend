jest.mock("../repositories/projectRepository", () => ({
  create: jest.fn(),
  addMember: jest.fn(),
  list: jest.fn(),
  countAll: jest.fn(),
  findById: jest.fn(),
  updateById: jest.fn(),
  archiveById: jest.fn(),
  removeMember: jest.fn(),
  isMember: jest.fn(),
  dashboard: jest.fn()
}));

jest.mock("../repositories/torRepository", () => ({
  findByProjectId: jest.fn()
}));

jest.mock("../services/rbacService", () => ({
  assertPermission: jest.fn().mockResolvedValue(true)
}));

const projectRepository = require("../repositories/projectRepository");
const projectService = require("../services/projectService");

describe("projectService", () => {
  it("creates project and assigns creator as manager", async () => {
    projectRepository.create.mockResolvedValue({ id: 3, name: "P1" });
    projectRepository.addMember.mockResolvedValue({});

    const result = await projectService.createProject({ name: "P1" }, { id: 1, role: "admin" });

    expect(result.id).toBe(3);
    expect(projectRepository.addMember).toHaveBeenCalledWith(3, 1, "project_manager");
  });
});
