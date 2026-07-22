jest.mock("../repositories/labelRepository", () => ({
  create: jest.fn(),
  findById: jest.fn(),
  listByProject: jest.fn(),
  countByProject: jest.fn(),
  updateById: jest.fn(),
  deleteById: jest.fn(),
  attachToTask: jest.fn(),
  removeFromTask: jest.fn()
}));

jest.mock("../repositories/projectRepository", () => ({
  findById: jest.fn()
}));

jest.mock("../repositories/taskRepository", () => ({
  findById: jest.fn()
}));

jest.mock("../services/rbacService", () => ({
  assertPermission: jest.fn().mockResolvedValue(true)
}));

const labelRepository = require("../repositories/labelRepository");
const projectRepository = require("../repositories/projectRepository");
const labelService = require("../services/labelService");

describe("labelService", () => {
  it("creates label for existing project", async () => {
    projectRepository.findById.mockResolvedValue({ id: 1 });
    labelRepository.create.mockResolvedValue({ id: 5, name: "bug" });

    const result = await labelService.createLabel({ project_id: 1, name: "bug", color_hex: "#FF0000" }, { id: 1, role: "admin" });

    expect(result.id).toBe(5);
  });
});
