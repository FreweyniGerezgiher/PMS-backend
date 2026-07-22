jest.mock("../repositories/taskRepository", () => ({
  create: jest.fn(),
  findById: jest.fn(),
  listByProject: jest.fn(),
  countByProject: jest.fn(),
  updateById: jest.fn(),
  deleteById: jest.fn(),
  createSubtask: jest.fn(),
  updateSubtask: jest.fn(),
  deleteSubtask: jest.fn(),
  assignUser: jest.fn(),
  unassignUser: jest.fn(),
  isAssignee: jest.fn()
}));

jest.mock("../repositories/projectRepository", () => ({
  findById: jest.fn(),
  listMemberUserIds: jest.fn().mockResolvedValue([1, 2, 3])
}));

jest.mock("../repositories/userRepository", () => ({
  findById: jest.fn()
}));

jest.mock("../services/rbacService", () => ({
  assertPermission: jest.fn().mockResolvedValue(true)
}));

jest.mock("../services/projectService", () => ({
  assertProjectTaskGate: jest.fn().mockResolvedValue(true),
  assertProjectReadAccess: jest.fn().mockResolvedValue(true),
  assertProjectContributorAccess: jest.fn().mockResolvedValue(true),
  assertProjectManageAccess: jest.fn().mockResolvedValue(true)
}));

jest.mock("../services/notificationService", () => ({
  notify: jest.fn().mockResolvedValue(true),
  notifyMany: jest.fn().mockResolvedValue(true)
}));

const taskRepository = require("../repositories/taskRepository");
const projectRepository = require("../repositories/projectRepository");
const taskService = require("../services/taskService");

describe("taskService", () => {
  it("creates task for project", async () => {
    projectRepository.findById.mockResolvedValue({ id: 2 });
    taskRepository.create.mockResolvedValue({ id: 11, project_id: 2 });

    const result = await taskService.createTask(2, { title: "Task" }, { id: 1, role: "admin" });

    expect(result.id).toBe(11);
  });
});
